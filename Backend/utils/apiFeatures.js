const product = require("../model/product");

class ApiFeatures{
    constructor(query, queryStr){
        this.query = query;
        this.queryStr = queryStr;
    }

    search(){
        const keyword = this.queryStr.keyword ? {
            name: {
                $regex: this.queryStr.keyword,
                $options: "i",
            },
        } : {};

        this.query = this.query.find({ ...keyword }); //Just sending the keyword we have just made
        return this;
    }

    filter(){
        const querycopy = {...this.queryStr}; // to make the copy of querystr instead of reference

        // removing some fields of category
        const removeFields = ["keyword", "page", "limit"];
        removeFields.forEach( (key) => delete querycopy[key] );

        console.log(querycopy);
        // filter for price and rating
        let queryStr = JSON.stringify(querycopy);  // to convert into string
        queryStr = queryStr.replace(/\b(gt|gte|lt|lte)\b/g, (key) => `$${key}`); 

        this.query = this.query.find(JSON.parse(queryStr));
        console.log(queryStr);
        return this;
    }

    pagination(resultPerPage){
        const currentPage  = Number(this.queryStr.page) || 1;
        const skip = resultPerPage * (currentPage - 1);
        this.query = this.query.limit(resultPerPage).skip(skip);
        return this;
    }


};

module.exports = ApiFeatures;
