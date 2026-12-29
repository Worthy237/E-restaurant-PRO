require('dotenv').config()
const express = require('express');
const items = require('./products')
const {sendImage,sendWhatsapp} = require('./fetch.js')
const app = express()

app.use(express.static('./public'))

app.use(express.urlencoded({extended: false}))

app.use(express.json())


app.get('/products', (req, res) => {
  res.status(200).json({success: true, data : items})
})
app.post('/order', async (req, res) => {
   const {basket, deliveryfee, Location, Number, OrderId} = req.body.Data;

  let totalPrice = 0;
  let TotalQuantity = 0;



 await sendWhatsapp(`INCOMING Order`);

  
  
  const prices = await sendImage (totalPrice, TotalQuantity, basket, items, OrderId);
console.log(prices)
  const message = `
  ORDER SUMMARY OF ORDER ID : ${OrderId}


  TotaL Quantity: ${prices.TotalQuantity}
  Sub Total: ${prices.totalPrice}
  Delivery Fee : ${deliveryfee}
  Grand Total : ${prices.totalPrice + deliveryfee}
  Custumer's Phone Number : ${Number}
  Custumer's Location: ${Location.userAddress}
  Delivery Distance: ${Location.deliveryDistance}
  Mapped psition : ${Location.mapLink}
  `;
        
  sendWhatsapp(message);

  res.status(201).json({success: true, data: 'Order successfully Created'})

})
app.listen(process.env.PORT || 5000, () => {
  console.log('Listening to port 5000....')
})

