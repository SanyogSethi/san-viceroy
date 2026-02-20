import dotenv from 'dotenv'
dotenv.config()

export const PORT = process.env.PORT || 4000
// MongoDB Atlas: use MONGODB_URI in .env (mongodb+srv://user:pass@cluster.mongodb.net/sanviceroy?retryWrites=true&w=majority)
// Local: mongodb://127.0.0.1:27017/sanviceroy
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sanviceroy'
export const JWT_SECRET = process.env.JWT_SECRET || 'san-viceroy-dev-secret-change-in-production'
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'
