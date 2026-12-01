import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from "../../../models/User.js";

export const loginAuth = async (req, res) => {
    const cookies = req.cookies
    const { email, password } = req.body

    /////////////////// check if there's user exist with this email /////////////

    if (!email || !password) {
        return res.sendStatus(400);
    } else if (password.trim().length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters"
        });
    }
    try {

        /////////////////// check if the user exists in the db ////

        const user = await User.findOne({ email });
        if (!user) return res.sendStatus(404);

        /////////////////// check if the password user entered match the db password ////

        const hashedPassword = user.password;
        const isMatch = await bcryptjs.compare(password, hashedPassword);
        if (!isMatch) return res.sendStatus(401);

        // create JWTs  

        const accessToken = jwt.sign({
            "userInfo": {
                "_id": user._id,
                "username": user.username,
            }
        },
            process.env.ACCESS_TOKEN_SECRET,
            { "expiresIn": "15m" }
        )

        const refreshToken = jwt.sign({
            "userInfo": {
                "_id": user._id,
                "username": user.username,
            }
        },
            process.env.REFRESH_TOKEN_SECRET,
            { "expiresIn": "2d" }
        )

        let newRefreshTokenArray = !cookies?.jwt ? user.refreshTokens : user.refreshTokens.filter(rt => rt !== cookies.jwt)

        if (cookies?.jwt) {
            res.clearCookie("jwt", { httpOnly: true, sameSite: "None", secure: true })
        }

        ////// save the current refreshToken in db and cookie header ////////

        user.refreshTokens = [...newRefreshTokenArray, refreshToken]
        await user.save()

        res.cookie('jwt', refreshToken, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000, sameSite: "None", secure: true });

        ////// send the the access token  ////////

        res.status(201).json({
            message: "Login successful",
            status: 201,
            accessToken: accessToken,
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }

}


export const registerAuth = async (req, res) => {
    // construct the data from the request body

    const { username, password, email, age, city } = request.body

    //////////////// check if all data submitted or not  ///////////////////

    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]$/;

    if (!username?.trim() || !email?.trim() || !password) {
        return res.status(400).json({
            message: "Username, email, and password are required."
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({
            message: "Invalid email format."
        });
    }

    if (password.trim().length < 8 || !passwordPattern.test(password)) {
        return res.status(400).json({
            message: "Password must be at least 8 characters and contain an uppercase letter, a lowercase letter, a number, and a special character (!@#$%^&*)."
        });
    }

    try {

        /////////////// check if there existing email with the submitted email ////////////

        const duplicate = await User.findOne({ email });
        if (duplicate) return response.sendStatus(409)

        /////////////// hashing the password then save the user data in database ////////////

        const hashedPassword = await bcryptjs.hash(password, 10)

        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            age,
            city
        })
        await newUser.save()
        return response.status(201).json({
            success: true,
            message: "User Created Successfully"
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }

}