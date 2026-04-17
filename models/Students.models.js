const mongoose = require('mongoose')

const StudentSchema = mongoose.Schema(
    {
        name : {
            type : String,
            required : true,

        },
        email : {
            type : String,
            required : true,

        },
        password : {
            type : String,
            required : true
        },
        borrowedBooks : [{
            type : mongoose.Schema.Types.ObjectId,
            ref :'Books'    

        }]

    }
    ,{timestamps : true})

const Student = mongoose.model('Student', StudentSchema)
module.exports = Student;