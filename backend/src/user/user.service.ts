import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './interface/user.interface';

@Injectable()
export class UserService {
  constructor(@InjectModel('User') private readonly userModel: Model<User>) {}

  async createUser(
    username: string,
    password: string,
    email?: string,
  ): Promise<{ id: string; username: string; email?: string }> {
    const existingUser = await this.userModel.findOne({ username }).exec();
    if (existingUser) {
      throw new NotFoundException('Username already exsits');
    }

    if (email) {
      const existingEmail = await this.userModel.findOne({ email }).exec();
      if (existingEmail) {
        throw new NotFoundException('Email already exists');
      }
    }

    const newUser = new this.userModel({ username, email, password });
    const savedUser = await newUser.save();
    return {
      id: (savedUser as any)._id?.toString?.() || '',
      username: savedUser.username,
      email: savedUser.email,
    };
  }

  async validateUser(
    username: string,
    password: string,
  ): Promise<{ id: string; username: string; email?: string }> {
    const user = await this.userModel.findOne({ username }).exec();
    if (!user) {
      throw new NotFoundException('User does not exist');
    }
    if (user.password !== password) {
      throw new NotFoundException('Invalid password');
    }

    return {
      id: (user as any)._id?.toString?.() || '',
      username: user.username,
      email: user.email,
    };
  }
}
