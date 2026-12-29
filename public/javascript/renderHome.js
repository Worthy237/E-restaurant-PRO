import { Card } from "../DATA/advert.js";

const CartHtml = document.querySelector('.first-section-js');
let htmlHolder = '';
Card.forEach((advertItem, index)=> {
  const delay = index * 0.3;
  htmlHolder += `
  <div class="pic-holder">
    <img src="${advertItem.image}" class="image">
    
  
  </div>
  <div class="text-section">
    <div>
      ${advertItem.pretext} 
    </div>
    <div class="text-eg">
      ${advertItem.text}
    </div>
  </div>
  
  `;
})

//console.log(CartHtml.innerHTML);
CartHtml.innerHTML = htmlHolder;