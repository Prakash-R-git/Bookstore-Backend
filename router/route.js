const express=require('express')
const userController=require('../controllers/userController')
const bookController=require('../controllers/bookController')
const jwtMiddleware = require('../middleware/jwtMiddleware')
const multerConflg = require('../middleware/multerMiddleware')
const adminjwtMiddleware = require('../middleware/adminjwtMiddleware')

const route=express.Router()

route.post('/api/register',userController.userRegister)
route.post('/api/login',userController.userLogin)
route.post('/api/google-login',userController.googleLogin)
route.post('/api/addBook',jwtMiddleware,multerConflg.array('UploadedImages',3),bookController.addBook)
route.get('/api/getBooks',jwtMiddleware,bookController.getBooks)
route.get('/api/getHomeBooks',bookController.getHomeBooks)
route.get('/api/viewBooks/:id',jwtMiddleware,bookController.viewBooks)

// ADMIN SIDE GET USER,GET BOOK
route.get('/api/getUsers',adminjwtMiddleware,userController.getUsers)
route.get('/api/getBooks',adminjwtMiddleware,bookController.getBooks)
route.put('/api/update-admin',adminjwtMiddleware,multerConflg.single('profile'),userController.updateAdmin)

route.put('/api/makePayment',jwtMiddleware,bookController.buyBook)
module.exports=route