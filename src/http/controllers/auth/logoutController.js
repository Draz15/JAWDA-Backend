import { User } from "../../../models/User.js";

export const logoutController = async (req, res) => {
    const cookies = req.cookies
    try {
        const refreshToken = cookies?.jwt;
        if (!refreshToken) res.sendStatus(204);

        // is refreshToken in the db 
        const user = await User.findOne({ refreshTokens: refreshToken });
        if (!user) {
            res.clearCookie("jwt", { httpOnly: true, sameSite: "None", secure: true })
            res.sendStatus(204);
        }

        // delete refreshToken from the db 
        let newRefreshTokenArray = user.refreshTokens.filter(rt => rt !== refreshToken);
        user.refreshTokens = structuredClone(newRefreshTokenArray);
        await user.save()
        res.clearCookie("jwt", { httpOnly: true, sameSite: "None", secure: true })


        return res.sendStatus(204)
    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}