import rateLimit from 'express-rate-limit';

const aiRateLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // limit each IP to 10 requests per windowMs
    keyGenerator:(req) =>{
        return req.user.userId;
    },
    handler:(res) =>{
        res.status(429).json({
            message:"Too many requests,please try again later"
        })
    }
});

export default aiRateLimiter;