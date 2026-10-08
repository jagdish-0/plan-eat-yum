const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
require('dotenv').config();
const mongoose = require('mongoose');
const base = 'http://127.0.0.1:3000/api/account';
const username = 'test_' + randomBytes(5).toString('hex');
const password = randomBytes(20).toString('hex');
let cookie;
async function call(path, method='GET', body, session=cookie) {
 const response=await fetch(base+path,{method,headers:{origin:'http://127.0.0.1:3000','Content-Type':'application/json',...(session?{cookie:session}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const text=await response.text(); return {response,data:text?JSON.parse(text):null};
}
(async()=>{try {
 let r=await call('/signup','POST',{username,password}); assert.equal(r.response.status,201,JSON.stringify(r.data));
 const id=r.data.user.id; cookie=r.response.headers.get('set-cookie').split(';')[0]; assert.ok(r.response.headers.get('set-cookie').includes('HttpOnly'));
 assert.equal((await call('/profile')).data.id,id);
 const sections = {
 expenses:{records:[{id:'test-expense',type:'expense',date:'2026-10-08',title:'Test groceries',total:10000,paid:{asha:10000},shares:{asha:5000,ravi:5000}},{id:'test-repayment',type:'repayment',date:'2026-10-08',from:'ravi',to:'asha',amount:2000}]},
 shopping:{items:[{id:'test-item',name:'rice',measure:'500 g',price:5000,bought:true}]},
 generated:{recipes:[{id:'test-recipe',name:'Test rice',servings:2,ingredients:[{name:'rice',measure:'100 g'}],steps:['Cook rice.']}]},
 plan:{entries:{'2026-10-08-lunch':{recipe:{id:'test-recipe',name:'Test rice'},portions:2,kcal:150}},goal:2000}
 };
 for (const [section,value] of Object.entries(sections)) {
  assert.equal((await call('/me/workspace/'+section,'PUT',{ownerId:id,value})).response.status,200,section);
  assert.deepEqual((await call('/me/workspace/'+section)).data,value,section);
 }
 assert.equal((await call('/me/saved-recipes/52795','POST')).response.status,201);
 assert.ok((await call('/me/saved-recipes')).data.includes('52795'));
 const value={items:[{name:'rice',quantity:500,unit:'g'}]};
 r=await call('/me/workspace/pantry','PUT',{ownerId:id,value}); assert.equal(r.response.status,200,JSON.stringify(r.data));
 assert.deepEqual((await call('/me/workspace/pantry')).data,value);
 assert.equal((await call('/me/workspace/pantry','PUT',{ownerId:'someone-else',value})).response.status,401);
 assert.equal((await call('/profile','GET',null,'feasto_session='+id)).response.status,401);
 await call('/logout','POST'); assert.equal((await call('/profile')).response.status,401);
 r=await call('/login','POST',{username,password}); assert.equal(r.response.status,201); cookie=r.response.headers.get('set-cookie').split(';')[0];
 assert.deepEqual((await call('/me/workspace/pantry')).data,value);
 for (const [section,value] of Object.entries(sections)) assert.deepEqual((await call('/me/workspace/'+section)).data,value,section+' after login');
 assert.ok((await call('/me/saved-recipes')).data.includes('52795'));
 assert.equal((await call('/me/saved-recipes/52795','DELETE')).response.status,200);
 assert.deepEqual((await call('/me/saved-recipes')).data,[]);
 await call('/logout','POST');
 console.log('PASS signup, HttpOnly session, all five saved sections, expense and repayment history, favorites, account isolation, logout and login');
} finally {
 await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27018/peydb');
 await mongoose.connection.collection('users').deleteOne({username}); await mongoose.disconnect();
}})().catch(e=>{console.error(e.message);process.exitCode=1;});
