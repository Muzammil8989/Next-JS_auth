import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/utils/config/db';
const bcrypt = require('bcrypt');

interface User {
  name: string;
  email: string;
  password: string;
}

// Handle POST request
export async function POST(req: NextRequest) {
  const { name, email, password }: Partial<User> = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
  }

  try {
    const { db } = await connectToDatabase();

    const existingUser = await db.collection<User>('users').findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: 'Email already registered' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user: User = {
      name,
      email,
      password: hashedPassword,
    };

    await db.collection<User>('users').insertOne(user);

    return NextResponse.json({ message: 'Registration successful!' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Internal server error', error }, { status: 500 });
  }
}
