const express = require('express')
const app = express()
const dotenv = require('dotenv')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const verify = require('./middleware/auth.middleware.js')
dotenv.config()

app.use(express.json())

const Books = require('./models/Books.models.js')
const Students = require('./models/Students.models.js')
const { mongo, default: mongoose } = require('mongoose')
const Student = require('./models/Students.models.js')

async function connectDB(){
    await mongoose.connect(process.env.MONGO_URL)
    .then(console.log('Connected Succesfully...')
    )
    .catch((err)=>console.log('Error',err)
    )
                
}


app.post('/books/post',async function(req, res){
    try {
        // const data = req.body;
        await Books.create(req.body)
        res.status(200).json({
            msg : "Succesefully inserted"
        })
        return;
        
    } catch (error) {
        console.log(error);
        res.status(400).json({
            msg : "Something went wrong"
        })
        return;
        
    }
    
})

app.post('/student/post',verify,async function(req, res){
    try {
        const {name, email, password} = req.body;
        if(!name || !email || !password){
            res.status(400).json({
                Message : "all fields are required!"
            })
        }

        const existUser = await Students.findOne({email})
        if(existUser){
            res.status(400).json({
                message : "User with this emal aldredy exist!"
            })
        }
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const newUser = await Student.create({
            name : name,
            email : email,
            password : hashedPassword
        })
        res.status(200).json({
            msg : "User created succesfully",
            id : newUser._id,
            name : name,
            email : email

        })

    } catch (error) {
        console.log(error);
        
    }
})

app.put('/books/new/:id', async function (req, res){
    try {
        const studentId = req.params.id;
        const {bookId} = req.body;

        console.log(studentId, bookId);
        
        const updatedStudent = await Students.findByIdAndUpdate(
            studentId,
            { $addToSet : {borrowedBooks : bookId}},
            {new : true}
        );

        if(!updatedStudent){
            res.status(400).json({
                msg : "Something went wrong!"
            })
        }
        if(updatedStudent){
            res.status(200).json({
                msg : "Updated succesfully"
            })
        }
        else{
            res.status(200).json({
                msg : "Something terrible happened!"
            })
        }

    } catch (error) {
        
    }

})

app.get('/books/get/:id',async function(req, res){
    try {
        const id = req.params.id
        const data = await Students.findById(id).populate('borrowedBooks')

        if(data){
            res.status(200).json({
                msg : "Succes",
                data : data
            })
        }
        else{
            res.status(400).json({
                msg : "Something is not right!"
            })
        }
        
    } catch (error) {
        console.log(error);
        
        
    }
    


})

app.post('/student/login',async function(req, res){
    try {
        const {email, password} = req.body;
        if(!email){
            res.status(400).json({
                msg : "all fields are necesarry"
            })
        }
        const existUser = await Student.findOne({email})
        if(!existUser){
            res.status(400).json({
                msg : "User doent exist!"
            })
        }

        const isMatch = await bcrypt.compare(password, existUser.password)
        if(!isMatch){
            res.status(400).json({
                msg : "login Failed!"
            })
        }
        const token = await jwt.sign({id : existUser._id},process.env.JWT_SECRET)
        res.status(200).json({
            Succes : true,
            message : "Logged in Succes",
            token : token
        })
    } catch (error) {
        res.status(400).json({
            msg : " Something went wrong!"
        })
    }
})

connectDB()
app.listen(3000)