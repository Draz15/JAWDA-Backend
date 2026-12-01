const options = ['http://localhost:3000', 'http://localhost:5173']

export const corsOptions = {
    origin: (origin, callback) => {
        if (options.indexOf(origin) !== -1 || !origin) {
            return callback(null, true)
        }
        else {
            throw new Error("not allowed by cors")
        }
    },
    optionSuccessStatus: 200
}