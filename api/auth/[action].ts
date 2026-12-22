import type { VercelRequest, VercelResponse } from '@vercel/node'
import google from './_google.js'
import login from './_login.js'
import signup from './_signup.js'

// One function for all three ways in: the Vercel plan allows 12 functions, and a 13th stops the whole deployment.
const ways = new Map([['login', login], ['signup', signup], ['google', google]])

export default (req: VercelRequest, res: VercelResponse) => {
  const way = ways.get(String(req.query.action))
  return way ? way(req, res) : res.status(404).json({ error: 'Not found' })
}
