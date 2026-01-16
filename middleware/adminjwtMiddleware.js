const jwt=require('jsonwebtoken')

const adminjwtMiddleware=(req,res,next)=>{
    console.log("Inside adminjwtMiddleware");
    console.log((req.headers.authorization.slice(7)));
    try {
        const token=req.headers.authorization.slice(7)
        const jwtVerification=jwt.verify(token,process.env.jwtKey)
        console.log(jwtVerification); //{userMail:'',role:'BookStore User',iat:12659158}
        req.payload=jwtVerification.userMail
        req.role=jwtVerification.role
        
        if(req.role=="Admin"){
             next()
        }
        else{
             res.status(403).json("Authorization Error..only admin can access")
        }
    } catch (err) {
       
        res.status(402).json("Authorization Error"+err)
    }   
}
module.exports=adminjwtMiddleware