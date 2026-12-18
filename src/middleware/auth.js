import { supabaseAuth } from "../db.js"

export const protect = async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1]

  if (!token)
    return res.status(401).json({ error: "Missing token" })

  const { data, error } = await supabaseAuth.auth.getUser(token)

  if (error || !data.user)
    return res.status(401).json({ error: "Invalid token" })

  req.user = data.user
  req.accessToken = token
  next()
}