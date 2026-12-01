const options = ['http://localhost:3000', 'http://localhost:5173']

export const credentials = async (req, res, next) => {
    const origin = req.headers?.origin
    if(options.indexOf(origin) !== -1 || !origin){
        res.setHeader('Access-Control-Allow-Credentials', "true")
    }
    next()
} 