const mongoose = require('mongoose')
const BooksSchema = mongoose.Schema(
    {
        title : {
            type : String,
            required : true
        },
        author : {
            type : String,
            required : true
        },
        pageCount : {
            type : Number,
            required : true
        },
    }
    ,{
        timestamps : true
    })

const Books = mongoose.model("Books", BooksSchema)
module.exports = Books;