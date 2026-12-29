  import distance from "https://esm.sh/@turf/distance@7";
  import {point} from "https://esm.sh/@turf/helpers@7";
  import { items } from "./products.js";
  import { locationINfo } from "./restur-location.js";


  export function renderBasketPage() {
    const pageHTML = document.querySelector('.js-main-conatiner');
    pageHTML.innerHTML = `
    <div class="basket-title">
        <div class="title-text">My Food Basket</div>
      </div>
      <div class="food-retaled">
      <div class="total-container">
        <div class="order-title">Order Summary</div>
        <div class="list-totals">
          <div class="total-type">
            <div> Total Quantity</div>
            <div >:</div>
            <div class="left-side-quantity js-basket-quantity">0</div>
          </div>
          <div class="total-type">
            <div>SubTotal </div>
            <div>:</div>
            <div class="left-side-subtotal js-total-food-price">0 FCFA</div>
          </div>
          <div class="total-type">
            <div>
              Delivery Fee 
            </div>
            <div>:</div>
            <div class="left-side-fee js-delivery-fee">
              <span class="spinner">&#8987;</span> FCFA
            </div>
          </div>
          <div class="total-type">
            <div>
              GRAND TOTAL
            </div>
            <div>:</div>
            <div class="left-side-grand js-grand-total">
              <span class="spinner">&#8987;</span> FCFA
            </div>
          </div>
          <div class="input-bars">
            <div><input class="user-loaction user-number js-user-number" placeholder="Phone Number">
            </div>
            
            <div class="usre-locatio-container">
              <input class="user-loaction js-user-location user-local" placeholder="Location">
              <div class="check-div">
              <label>
                <input  type="checkbox" class="checkbox js-checkbox">
              </label>
              </div>
            </div>
          </div>
          <div class="js-wrong-input error-message"> 
           
          </div>
          <div class="button-order-container">
            <div class="js-button-order">
                <button class="order-button js-order-button">
                  ORDER NOW
                </button>
            </div>
            
          </div>
          <div class="paynent-notice">
            <div>&#10003; Payment On Delivery</div>
            </div>
        </div>
      </div>
      
      <div class="basket-items-main-container js-items-loader">

      </div>
      </div>
    `;
  }
  
  export const basket = JSON.parse(localStorage.getItem('basket')) || [];


 export function calculatBasketQuantity() {
      let basketQuantity = 0;
      basket.forEach((item) => {
        basketQuantity += item.quantity;
      })
      
      return basketQuantity;
    }
 export function addToBasket(foodId){let matchingItem;
      basket.forEach((basketItem) => {
        if(foodId === basketItem.id){
          matchingItem = basketItem 
        }
      });
      if(matchingItem){
        matchingItem.quantity += 1;
      }
      else{
        basket.push({
        id:  foodId,
        quantity: 1
        });
      }
    }
   export function getmatchingFood(basketItem){
    let matchingFood;
    items.forEach((item) => {
      if(item.id === basketItem.id){
        matchingFood = item;
      }
    }) 
    return matchingFood;
  }
    export function calculatToatlBasketPrice() { 
      let totalPrice = 0;
      basket.forEach((basketItem) => {
        let matchingFood;
       matchingFood = getmatchingFood(basketItem)
    if(matchingFood){
      totalPrice += matchingFood.price * basketItem.quantity;
    }
        
      })
      return totalPrice;
      
    }
   export  function CalculateDiliveryFee(){
      let deliveryfee = 0;
      let divident  = calculatToatlBasketPrice() / 8000;
      if (divident < 1 && divident != 0){
        deliveryfee += locationINfo.deliveryInfo.fee;
      } else {
        divident = Math.round(divident);
        for (let i = 1; i<= divident; i++ ){
          if (i === 1){
            deliveryfee += locationINfo.deliveryInfo.fee;
          } else{
            deliveryfee += locationINfo.deliveryInfo.fee/2;
          }
        }
      }
      return deliveryfee;
    }
 export   function grantTotal(){
      return calculatToatlBasketPrice() + CalculateDiliveryFee();
    }
    

   export  const markCheck =  async function () {
        const input = document.querySelector('.js-user-location').value;
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=`
                    + encodeURIComponent(buildSearchText(input))
        const data = await(await fetch(url)).json();
        
          calculateDelivery(parseFloat(data[0].lat), parseFloat(data[0].lon), data[0].display_name, buildSearchText(input))
          const deliveryFeeHTML = document.querySelector('.js-delivery-fee');
          deliveryFeeHTML.innerHTML = `${CalculateDiliveryFee()} FCFA`;;
          const grantTotalHTML = document.querySelector('.js-grand-total');
          grantTotalHTML.innerHTML = `${grantTotal()} FCFA`;
        
      }

   export  function updateBasketQuantity(upadateButton, renderBasket, RenderPrices){
    
      upadateButton.forEach((button) => {
        
        button.addEventListener('click', (basketItem) => {
          const element = button.closest('.item-container');
            const InputHtml = element.querySelector('.js-input');
            const foodId = button.dataset.foodId
            let matchingFood;
            basket.forEach((basketItem) => {
              
            if(basketItem.id === foodId){
              matchingFood = basketItem;
            }
          })
          if(!InputHtml.classList.contains('active')){
            
            InputHtml.classList.add('active');
            InputHtml.value = matchingFood.quantity
              
            return;
          } 
          let newQuantity = Number(InputHtml.value);
          
          
          basket.forEach((basketItem) => {
            if(basketItem.id === foodId){
              matchingFood = basketItem;
            }
            
            
              if(matchingFood){
                matchingFood.quantity = newQuantity;
                
              }
                
                InputHtml.classList.remove('active');
               
              
          
          })
          if(matchingFood.quantity === 0){
            const index = basket.findIndex(item => item.id === foodId);
            basket.splice(index, 1);
            
          }
          localStorage.setItem('basket', JSON.stringify(basket));
         if (document.querySelector('.js-checkbox').checked === true){
          markCheck();
         }
          
          RenderPrices();
          renderBasket();
                
        })
      })
    }
    
    
    function calculateDelivery(userLat, userlng, loactionName, userAddress) {
      const resturantLOC = point([locationINfo.RESTAURANT_LNG, locationINfo.RESTAURANT_LAT]);
      const userLOC = point([userlng, userLat])
      const deliveryDistance = Math.round(distance(resturantLOC, userLOC, {units: "kilometers"} )* 100) / 100;
      let fee = 0;
      if (deliveryDistance <= 2.5 ){
        fee = 1000 
      } else if (deliveryDistance <= 5.5 ){
        fee = 1700;
      } else if (deliveryDistance <= 8.5 ){
        fee = 2200
      } else if (deliveryDistance <= 10)(
        fee = 2500
      )
      locationINfo.deliveryInfo = {
        userAddress,
        loactionName,
        deliveryDistance,
        fee,
        withinRange : fee !== 0,
        mapLink: `http://maps.google.com/?q=${userLat},${userlng}`
      }
      const CanDeliver = locationINfo.deliveryInfo.withinRange;
      // calculation on final fee
    }
    export function GPSpermision() {
      
        document.querySelector('.js-checkbox').checked = false
        navigator.geolocation.getCurrentPosition(
          
          function (position){
            let id;
            const accuracy = position.coords.accuracy;
            if (accuracy > 500){
              const ErroHtml = document.querySelector('.js-wrong-input');
            let errorMessage = ` <div>location too inaccurate, use manuel</div>`;
            ErroHtml.innerHTML = errorMessage;
            
            id = setTimeout(() =>{
              errorMessage = '';
              ErroHtml.innerHTML = errorMessage;
            }, 10000);
            
              return
            }

            
            automaticLocation(position);
          },
          function(err){
            
          },
          {enableHighAccuracy : true, timeout: 10000}
        );
      
    };
    async function automaticLocation(position) {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
      const deliverydata = await (await fetch(url)).json();

      calculateDelivery(lat, lng, deliverydata.display_name, display_name || "GPS Location" )
      document.querySelector('.js-user-location').value = locationINfo.deliveryInfo.loactionName;
      const deliveryFeeHTML = document.querySelector('.js-delivery-fee');
          deliveryFeeHTML.innerHTML = `${CalculateDiliveryFee()} FCFA`;;
          const grantTotalHTML = document.querySelector('.js-grand-total');
          grantTotalHTML.innerHTML = `${grantTotal()} FCFA`;
      
    }
  
    function buildSearchText(userInput) {
      let text = userInput.trim();

      const lowerCase = text.toLowerCase();
      if (!lowerCase.includes("bamenda")){
        text += ", Bamenda";
      } 
      if (!lowerCase.includes("north west") && !lowerCase.includes("northwest")){
        text += ", North West Region";
      }
      if (!lowerCase.includes("cameroon")){
        text += ", Cameroon";
      } 
      return text
    }

    function isTooBroad(userInput){
      const cleaned = userInput.toLowerCase()
      .replaceAll('bamenda', '')
      .replaceAll('north west region', '')
      .replaceAll('cameroon', '')
      .replaceAll(' , ', '')
      .trim();
      return cleaned.length < 3;
    }
      export function initLocationCheck() {
        let id;
      document.querySelector('.js-checkbox').addEventListener('change', async function () {
        clearTimeout(id)
        if (!this.checked) return;
        const input = document.querySelector('.js-user-location').value;

        if(isTooBroad(input)){
          const ErroHtml = document.querySelector('.js-wrong-input');
            let errorMessage = ` <div>Please Enter Your Quater eg up station</div>`;
            ErroHtml.innerHTML = errorMessage;
            
             id = setTimeout(() =>{
              errorMessage = '';
              ErroHtml.innerHTML = errorMessage;
            }, 2000);
            document.querySelector('.js-wrong-input').checked = false;
            this.checked=false
            
          return
        }
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=`
                    + encodeURIComponent(buildSearchText(input))
        const data = await(await fetch(url)).json();
        if (data.length === 0){
          const ErroHtml = document.querySelector('.js-wrong-input');
            let errorMessage = ` <div>Location not found. Check Spellings</div>`;
            ErroHtml.innerHTML = errorMessage;
            
            id = setTimeout(() =>{
              errorMessage = '';
              ErroHtml.innerHTML = errorMessage;
            }, 2000);
            document.querySelector('.js-wrong-input').checked = false;
            this.checked=false
            return
          }
          calculateDelivery(parseFloat(data[0].lat), parseFloat(data[0].lon), data[0].display_name, buildSearchText(input))
          const deliveryFeeHTML = document.querySelector('.js-delivery-fee');
          deliveryFeeHTML.innerHTML = `${CalculateDiliveryFee()} FCFA`;;
          const grantTotalHTML = document.querySelector('.js-grand-total');
          grantTotalHTML.innerHTML = `${grantTotal()} FCFA`;
          
        if (data.length !== 0){
          const ErroHtml = document.querySelector('.js-wrong-input');
            let errorMessage = ` <div class="location-found">Location Found, Now Place Your Order</div>`;
            ErroHtml.innerHTML = errorMessage;
            
            id = setTimeout(() =>{
              errorMessage = '';
              ErroHtml.innerHTML = errorMessage;
            }, 5000);
          }
      })
    }
    
    /*
    export function placeOrder(){
      let id;
      const button = document.querySelector('.js-order-button');
      button.addEventListener('click', () =>{
        clearTimeout(id);
        const orderedLocationHTML = document.querySelector('.js-user-location');
        const orderedLocation = orderedLocationHTML.value
        if (basket.length === 0){
           const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>Can't Place Order Of an Empty basket</div>`;
          ErroHtml.innerHTML = errorMessage;
          
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 2000);
          
        } else if (orderedLocation === ''){
          const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>please Enter you location</div>`;
          ErroHtml.innerHTML = errorMessage;
          
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 2000);
        } else{
          let foodOrderData = '';
          let matchingFood;
          basket.forEach((basketItem) =>{
            items.forEach((item) =>{
              if(basketItem.id === item.id){
                matchingFood = item;
              }
            })
            let foodimage = window.location.origin + "/" + matchingFood.image;
             foodOrderData += `${foodimage} \n
Food Name : ${matchingFood.name}Food Price : ${matchingFood.price }Quantity: ${basketItem.quantity}
              
              `
              
          })
          const buttonHTML = document.querySelector('.js-button-order');
          const phoneNumber = 237651786051;
          let finalData = `${foodOrderData}Greetings Please I Wish To Order This, Can You Provide Me With Your Payment Method Thanks 
          
          Total Food Price : ${calculatToatlBasketPrice()} 
          Delivery Fee : ${CalculateDiliveryFee()},
          GRAND TOTAL : ${grantTotal()}
          Location: ${orderedLocation}`;
          const EndCodedData = encodeURIComponent(finalData);
        
          //

          window.location.href = `whatsapp://send?phone=${phoneNumber}&text=${EndCodedData}`;
          
          setTimeout(() =>{
            window.open(`https://wa.me/${phoneNumber}?text=${EndCodedData}`, '_blank');
          }, 1000);
          /*
           buttonHTML.innerHTML =`<a href="whatsapp://send?phone=${phoneNumber}&text=${EndCodedData} >
                <button class="order-button js-order-button">
                  ORDER NOW
                </button>
              </a>`;
              
             setTimeout(() => {
              orderedLocationHTML.value = '';
          localStorage.removeItem('basket');
          renderBasketPage();
             }, 3000);
          
          

        }
        
      });
    }
    */

    // backEnd Order


    function isOnlyNumber(value) {
      return /^\d+$/.test(value.trim());
    }
    function OrderId() {
      const id = Math.random().toString(36).slice(2, 10).toUpperCase().split('').join(' ');
      return id;
    }

    export function placeOrder(){
      let id;
      const button = document.querySelector('.js-order-button');
      button.addEventListener('click',async () =>{
        clearTimeout(id);
        const orderedLocationHTML = document.querySelector('.js-user-location');
        const orderedLocation = orderedLocationHTML.value;
        const NUmberhtml = document.querySelector('.js-user-number');
        const number = NUmberhtml.value;
        if (basket.length === 0){
           const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>Can't Place Order Of an Empty basket</div>`;
          ErroHtml.innerHTML = errorMessage;
          
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 2000);
          
        } else if (orderedLocation === ''){
          const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>please Enter you location</div>`;
          ErroHtml.innerHTML = errorMessage;
          
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 2000);
        } else if (document.querySelector('.js-checkbox').checked === false){
          const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>please click the &#128205;</div>`;
          ErroHtml.innerHTML = errorMessage;
          
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 7000);
        }else if (!isOnlyNumber(number)){
          const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>Enter Only Numbers</div>`;
          ErroHtml.innerHTML = errorMessage;
          
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 4000);
        }
         else if (locationINfo.deliveryInfo === null){
          const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>please click the &#128205;</div>`;
          ErroHtml.innerHTML = errorMessage;
          
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 7000);
        }else if (!isOnlyNumber(number)){
          const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>Enter Only Numbers</div>`;
          ErroHtml.innerHTML = errorMessage;
          
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 4000);
        } else if (number.length === '' || (number.length < 9 || (number.length > 9 && number.length != 12))) {
          const ErroHtml = document.querySelector('.js-wrong-input');
          let errorMessage = ` <div>please Enter a valide Phone Number</div>`;
          ErroHtml.innerHTML = errorMessage;
          id = setTimeout(() =>{
            errorMessage = '';
            ErroHtml.innerHTML = errorMessage;
          }, 2000);
        }else{
          const orderData = {
            basket: basket,
            deliveryfee: CalculateDiliveryFee(),
            Location: locationINfo.deliveryInfo,
            Number : number,
            OrderId : OrderId()            
          }
          try{
            
            const response =  await fetch('/order', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              Data:  orderData
            })

            })
            const respond = await response.json();
            if (respond.data === 'Order successfully Created'){
              const ErroHtml = document.querySelector('.js-wrong-input');
            let errorMessage = ` <div class="location-found">Your Order Was Successfully Placed!!</div>`;
            ErroHtml.innerHTML = errorMessage;
            console.log('creatd');
            id = setTimeout(() =>{
              errorMessage = '';
              ErroHtml.innerHTML = errorMessage;
            }, 8000);
            localStorage.removeItem('basket');
            id = setTimeout(() =>{
             renderBasketPage();
            }, 7000);
            // 
            
              
            }
          }catch(err){
            const ErroHtml = document.querySelector('.js-wrong-input');
            let errorMessage = ` <div> There Was An Unexpected Error please try again</div>`;
            ErroHtml.innerHTML = errorMessage;
            
            id = setTimeout(() =>{
              errorMessage = '';
              ErroHtml.innerHTML = errorMessage;
            }, 4000);
          }
          /*
          let foodOrderData = '';
          let matchingFood;
          basket.forEach((basketItem) =>{
            items.forEach((item) =>{
              if(basketItem.id === item.id){
                matchingFood = item;
              }
            })
            let foodimage = window.location.origin + "/" + matchingFood.image;
             foodOrderData += `${foodimage} \n
Food Name : ${matchingFood.name}Food Price : ${matchingFood.price }Quantity: ${basketItem.quantity}
              
              `
              
          })
          const buttonHTML = document.querySelector('.js-button-order');
          const phoneNumber = 237651786051;
          let finalData = `${foodOrderData}Greetings Please I Wish To Order This, Can You Provide Me With Your Payment Method Thanks 
          
          Total Food Price : ${calculatToatlBasketPrice()} 
          Delivery Fee : ${CalculateDiliveryFee()},
          GRAND TOTAL : ${grantTotal()}
          Location: ${orderedLocation}`;
          const EndCodedData = encodeURIComponent(finalData);
        
          //

          window.location.href = `whatsapp://send?phone=${phoneNumber}&text=${EndCodedData}`;
          
          setTimeout(() =>{
            window.open(`https://wa.me/${phoneNumber}?text=${EndCodedData}`, '_blank');
          }, 1000);
          /*
           buttonHTML.innerHTML =`<a href="whatsapp://send?phone=${phoneNumber}&text=${EndCodedData} >
                <button class="order-button js-order-button">
                  ORDER NOW
                </button>
              </a>`;
              
             setTimeout(() => {
              orderedLocationHTML.value = '';
          localStorage.removeItem('basket');
          renderBasketPage();
             }, 3000);
          
          */

        }
        
      });
    }




  /*[
  
  {
    name: 'Achu & Yellow Soup',
    image: 'dishes-image/achu1.jpg',
    price: 2500,
    quantity: 2
  },
  {
    name: 'WaterFufu & Eru',
    image: 'dishes-image/waterfufu_eru.jpg',
    price: 1800,
    quantity: 3
  },
  {
    name: 'Ndole & Yam',
    image: 'dishes-image/ndolle-yam.jpg',
    price: 1500,
    quantity: 1
  },
  {
    name: 'Meat Soup & Ripe Plantains',
    image: 'dishes-image/meat-soup.jpg',
    price: 2300,
    quantity: 2
  },
  {
    name: 'Grilled Fish & Dodo',
    image: 'dishes-image/grill-fish.jpg',
    price: 3000,
    quantity: 4
  },
  {
    name: 'Koki & Ripe Plantains',
    image: 'dishes-image/koki.jpg',
    price: 1000,
    quantity: 5
  }
  
]*/;
