import jwt from "jsonwebtoken";
import { User } from "../../../models/User.js";


export const refreshTokenController = async (req, res) => {

    const cookies = req.cookies

    try {
        if (!cookies?.jwt) {
            return res.sendStatus(401)
        }

        let refreshToken = cookies.jwt
        res.clearCookie("jwt", { httpOnly: true, sameSite: "None", secure: true })

        /////// check if the refreshToken exist in the db /////

        const user = await User.findOne({ refreshTokens: refreshToken }).exec()

        if (!user) {
            // remove all user refresh tokens from db if the refresh token is not found 

            jwt.verify(
                refreshToken,
                process.env.REFRESH_TOKEN_SECRET,
                async (error, decode) => {
                    if (error) {
                        return res.sendStatus(403)
                    }
                    const hackedUser = await User.findOne({ username: token.username })
                    hackedUser.refreshToken = []
                    await hackedUser.save()
                    return res.sendStatus(401)
                }
            )
        }

        let newRefreshTokenArray = user.refreshTokens.filter(rt => rt !== refreshToken);
        const username = user.username;

        jwt.verify(refreshToken,
            process.env.REFRESH_TOKEN_SECRET,
            async (error, decode) => {
                if (error) {
                    user.refreshTokens = structuredClone(newRefreshTokenArray);
                    await user.save();
                    return res.sendStatus(401);
                }
                else if (decode.username !== username) {
                    user.refreshTokens = structuredClone(newRefreshTokenArray)
                    return res.sendStatus(403);
                }

                // create new access token

                const newAccessToken = jwt.sign({
                    "userInfo": {
                        "_id": user._id,
                        "username": user.username,
                    }
                },
                    process.env.ACCESS_TOKEN_SECRET,
                    { "expiresIn": "15m" }
                )

                const newRefreshToken = jwt.sign({
                    "userInfo": {
                        "_id": user._id,
                        "username": user.username,
                    }
                },
                    process.env.REFRESH_TOKEN_SECRET,
                    { "expiresIn": "2d" }
                )

                // save the new refresh token in db and cookie 
                user.refreshTokens = [...newRefreshTokenArray, newRefreshToken]
                await user.save()
                res.cookie('jwt', newRefreshToken, { httpOnly: true, sameSite: 'None', secure: true })

                return res.status(200).json({
                    newAccessToken
                })
            }

        )

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }

}