  async function sendWhatsapp ( message) {
    const url = `${process.env.GREEN_API_URL}/waInstance${process.env.GREEN_ID}/sendMessage/${process.env.GREEN_TOKEN}`
    const respond = await fetch(url, {
      method: `POST`,
      headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      chatId:`${process.env.SELLER_WHATSAPP}@c.us`,
      message : message
    })

  })
  const data = await respond.json();

}

async function sendImage (totalPrice, TotalQuantity, basket, items,OrderId) {
  
  
    for (const food of basket) {
      for (const item of items) {
        
        
      if (food.id === item.id ){
        totalPrice += (item.price * food.quantity)
        TotalQuantity += food.quantity;
        
        if(!process.env.GREEN_TOKEN){
          return
        }
        const caption = `FOOD: ${item.name}\n Price per 1: ${item.price}\n Quantity: ${food.quantity}\nTotalPrice : ${food.quantity * item.price}\n ORDER ID : ${OrderId}`;
        const url = `${process.env.GREEN_API_URL}/waInstance${process.env.GREEN_ID}/sendFileByUrl/${process.env.GREEN_TOKEN}`;
        const response = await fetch (url, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              chatId:`${process.env.SELLER_WHATSAPP}@c.us`,
              urlFile: `https://e-restaurant-nu.vercel.app/${item.image}`,
              fileName: 'product.jpg',
            caption: caption
            })
          });
          const result = await response.json();
          
      } 

      }
  
    }
    return  {totalPrice, TotalQuantity}
 }


module.exports = {sendImage,sendWhatsapp}