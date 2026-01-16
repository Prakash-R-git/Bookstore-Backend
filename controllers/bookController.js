const books = require('../models/bookModel')
const stripe= require('stripe')(process.env.paymentKey)

exports.addBook = async (req, res) => {
    console.log("Inside add Book");
    console.log(req.body);

    const { title, author, noofpages, imageUrl, price, dprice, abstract, publisher, language, isbn, category } = req.body
    // Image file to filename
    console.log(req.files); // Image file [{...},{},{}]
    const UploadedImages = []
    req.files.map(item => UploadedImages.push(item.filename))
    console.log(UploadedImages); // [img,img,img]

    // get userMail from JWT verification
    const userMail = req.payload
    console.log(userMail);


    // Add book

    try {
        const existingBook = await books.findOne({ title, userMail })
        // res.status(200).json({ message: "book.",existingBook })

        if (existingBook) {
            res.status(402).json("Book alredy exist...")
        }
        else {
            const newBook = new books({ title, author, noofpages, imageUrl, price, dprice, abstract, publisher, language, isbn, category, UploadedImages, userMail })
            await newBook.save()
            res.status(200).json({ message: "Book Added Successfully..." })
        }
    } catch (err) {
        res.status(500).json("Err" + err)
    }

    // res.send("Request Received...")
}


exports.getBooks = async (req, res) => {
    try {
        const allBooks = await books.find()
        res.status(200).json(allBooks)

    } catch (err) {
        res.status(200).json("Err", err)
    }
}
exports.getHomeBooks = async (req, res) => {
    try {
        const allBooks = await books.find().sort({ _id: -1 }).limit(4)
        res.status(200).json(allBooks)

    } catch (err) {
        res.status(200).json("Err", err)
    }
}


exports.viewBooks = async (req, res) => {
    console.log(req.params);
    try {

        const { id } = req.params
        console.log(id);
        const viewExistBook = await books.findOne({ _id: id })
        if (viewExistBook) {
            res.status(200).json(viewExistBook)
        }
        else {
            res.status(404).json("Book not Found")
        }

    } catch (err) {
        res.status(500).json(err)

    }
    res.send('Request Received')

}
exports.buyBook = async (req, res) => {
    console.log("Inside Payment");
    const { bookDetails } = req.body
    email = eq.payload.userMail
    try {

        const existingBook = await books.findByIdAndUpdate(bookDetails._id, {
            title: bookDetails.title,
            author: bookDetails.author,
            noofpages: bookDetails.noofpages,
            imageUrl: bookDetails.imageUrl,
            price: bookDetails.price,
            dprice: bookDetails.dprice,
            abstract: bookDetails.abstract,
            publisher: bookDetails.publisher,
            language: bookDetails.language,
            isbn: bookDetails.isbn,
            category: bookDetails.category,
            UploadedImages: bookDetails.UploadedImages,
            status: "sold",
            userMail: bookDetails.userMail,
            brought: email
        }, { new: true }
        )

        const line_items = [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: bookDetails.title,
            description: `${bookDetails.author} | ${bookDetails.publisher}`,
            images: [bookDetails.imageUrl],
            metadata: {
              title: bookDetails.title,
              author: bookDetails.author,
              noofpages: bookDetails.noofpages,
              imageUrl: bookDetails.imageUrl,
              price: bookDetails.price,
              dprice: bookDetails.dprice,
              abstract: bookDetails.abstract,
              publisher: bookDetails.publisher,
              language: bookDetails.language,
              isbn: bookDetails.isbn,
              category: bookDetails.category,
              UploadedImages: bookDetails.UploadedImages,
              status: "sold",
              userMail: bookDetails.userMail,
              brought: email,
            },
          },
          unit_amount: Math.round(Number(bookDetails.dprice) * 100),
        },
        quantity: 1,
      },
    ];

        const session = await stripe.checkout.sessions.create({
            payment_method_types:['card'],
            success_url: 'https://frontend-bookstore-neon.vercel.app/payment-success',
            cancel_url: 'https://frontend-bookstore-neon.vercel.app/payment-error',
            line_items,
            mode: 'payment',
        });
        res.status(200).json({message:"success",session,sessionID:session.id})

    } catch (err) {
        res.status(500).json("Payment Err"+err)

    }


}