import jwt from 'jsonwebtoken'



export const verifyJWT = async (req, res, next) => {
    const secretTokenKey = process.env.ACCESS_TOKEN_SECRET;

    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.sendStatus(401);

    const sentToken = authHeader.split(' ')[1];
    jwt.verify(
        sentToken,
        secretTokenKey,
        (error, token) => {
            if (error) return res.sendStatus(403);

            res.username = token.username;
            next();
        }
    )
} 