

export let items = []
const getItems = async () => {
  try{
    const res = await fetch('/products')
    const  response = await res.json();
    items =  response.data;
  }catch(error){
  
  };
  
  
   
}
await getItems()



