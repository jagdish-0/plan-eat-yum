import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './interface/user.interface';
import { hashPassword, checkPassword, tokenHash, newToken } from './security';

type DuplicateKeyError = {
  code: 11000;
  keyPattern?: Record<string, unknown>;
  keyValue?: Record<string, unknown>;
};

function isDuplicateKeyError(error: unknown): error is DuplicateKeyError {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

@Injectable()
export class UserService {
  constructor(@InjectModel('User') private readonly userModel: Model<User>) {}
  async onModuleInit() {
    // One-time migration of existing plaintext credentials; never log passwords.
    for await (const user of this.userModel.find({ password: { $not: /^scrypt:/ } }).cursor()) {
      await this.userModel.updateOne({ _id: user._id, password: user.password }, { $set: { password: await hashPassword(user.password) } });
    }
  }

  async authenticate(cookie: string = ''): Promise<string> {
    const token = cookie.split(';').map(part => part.trim()).find(part => part.startsWith('feasto_session='))?.slice(15);
    if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new UnauthorizedException('Please log in.');
    const user = await this.userModel.findOne({ sessions: { $elemMatch: { hash: tokenHash(token), expires: { $gt: new Date() } } } }).exec();
    if (!user) throw new UnauthorizedException('Your session expired. Please log in again.');
    return String(user._id);
  }

  async session(userId: string) {
    const token = newToken();
    await this.userModel.updateOne({ _id: userId }, { $push: { sessions: { $each: [{ hash: tokenHash(token), expires: new Date(Date.now() + 7 * 86400000) }], $slice: -5 } } });
    return token;
  }

  async logout(cookie: string = '') {
    const token = cookie.split(';').map(part => part.trim()).find(part => part.startsWith('feasto_session='))?.slice(15);
    if (token) await this.userModel.updateMany({ 'sessions.hash': tokenHash(token) }, { $pull: { sessions: { hash: tokenHash(token) } } });
  }

  async profile(userId: string) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) throw new UnauthorizedException();
    return { id: String(user._id), username: user.username, email: user.email, savedRecipes: user.savedRecipes || [] };
  }

  async readWorkspace(userId: string, section: string) {
    this.checkSection(section);
    const user = await this.userModel.findById(userId).exec();
    return (user as any)?.workspace?.[section] || null;
  }

  private checkSection(section: string) {
    if (!['pantry', 'expenses', 'plan', 'generated', 'shopping'].includes(section)) throw new BadRequestException('Unknown data section');
  }

  async writeWorkspace(userId: string, section: string, value: unknown) {
    this.checkSection(section);
    if (!value || typeof value !== 'object' || JSON.stringify(value).length > 250000) throw new BadRequestException('Invalid or oversized data');
    const data = value as Record<string, any>;
    const listKey = section === 'expenses' ? 'records' : section === 'generated' ? 'recipes' : 'items';
    if (section === 'plan') {
      if (!data.entries || typeof data.entries !== 'object' || Array.isArray(data.entries) || (data.goal !== null && (!Number.isFinite(data.goal) || data.goal <= 0))) throw new BadRequestException('Invalid meal plan');
    } else if (!Array.isArray(data[listKey]) || data[listKey].some(item => !item || typeof item !== 'object' || Array.isArray(item))) throw new BadRequestException('Invalid workspace data');
    await this.userModel.updateOne({ _id: userId }, { $set: { [`workspace.${section}`]: value } });
    return { saved: true };
  }

  async createUser(
    username: string,
    password: string,
    email?: string,
  ): Promise<{
    id: string;
    username: string;
    email?: string;
    savedRecipes?: string[];
  }> {
    const validPassword = typeof password === 'string' && /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{10,128}$/.test(password);
    if (typeof username !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(username) || !validPassword || (email && (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) throw new BadRequestException('Use a valid username, email, and a password of at least 10 characters with letters and numbers.');
    email = email?.trim().toLowerCase();
    const existingUser = await this.userModel.findOne({ username }).exec();
    if (existingUser) {
      throw new ConflictException('Username is already registered');
    }

    if (email) {
      const existingEmail = await this.userModel.findOne({ email }).exec();
      if (existingEmail) {
        throw new ConflictException('Email is already registered');
      }
    }

    const newUser = new this.userModel({ username, ...(email ? { email } : {}), password: await hashPassword(password) });
    let savedUser;
    try {
      savedUser = await newUser.save();
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      const field = Object.keys(error.keyPattern || error.keyValue || {})[0];
      throw new ConflictException(field === 'email' ? 'Email is already registered' : 'Username is already registered');
    }
    return {
      id: (savedUser as any)._id?.toString?.() || '',
      username: savedUser.username,
      email: savedUser.email,
      savedRecipes: savedUser.savedRecipes || [],
    };
  }

  async validateUser(
    username: string,
    password: string,
  ): Promise<{
    id: string;
    username: string;
    email?: string;
    savedRecipes?: string[];
  }> {
    if (typeof username !== 'string' || typeof password !== 'string' || password.length > 128) throw new UnauthorizedException('Invalid username or password');
    const user = await this.userModel.findOne({ username }).exec();
    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }
    if (!(await checkPassword(password, user.password))) {
      throw new UnauthorizedException('Invalid username or password');
    }

    return {
      id: (user as any)._id?.toString?.() || '',
      username: user.username,
      email: user.email,
      savedRecipes: user.savedRecipes || [],
    };
  }

  async getSavedRecipes(userId: string): Promise<string[]> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return Array.from(
      new Set((user.savedRecipes || []).map((mealId) => String(mealId))),
    );
  }

  async addSavedRecipe(userId: string, mealId: string): Promise<string[]> {
    if (!mealId || !mealId.trim()) {
      throw new BadRequestException('Recipe ID is required');
    }

    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const currentRecipes = Array.isArray(user.savedRecipes)
      ? user.savedRecipes.map((id) => String(id))
      : [];
    const normalizedMealId = String(mealId).trim();
    const updatedRecipes = Array.from(
      new Set([...currentRecipes, normalizedMealId]),
    );

    user.savedRecipes = updatedRecipes;
    await user.save();

    return updatedRecipes;
  }

  async removeSavedRecipe(userId: string, mealId: string): Promise<string[]> {
    if (!mealId || !mealId.trim()) {
      throw new BadRequestException('Recipe ID is required');
    }

    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const currentRecipes = Array.isArray(user.savedRecipes)
      ? user.savedRecipes.map((id) => String(id))
      : [];
    const normalizedMealId = String(mealId).trim();
    const updatedRecipes = currentRecipes.filter(
      (id) => id !== normalizedMealId,
    );

    user.savedRecipes = updatedRecipes;
    await user.save();

    return updatedRecipes;
  }
}
