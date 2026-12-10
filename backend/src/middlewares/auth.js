import jwt from "jsonwebtoken";

const requiredAuth = (req,res,next )=> {
    const header = req.headers.authorization;
    if(!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({error: "Login required"});
    }
    const token = header.split(" ")[1];
    try {
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ error: 'JWT_SECRET not configured' });
        }
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({error: "Invalid or expired token"});
    }
};
export default requiredAuth;