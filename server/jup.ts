import axios from "axios"
const JUP_URL="https://lite-api.jup.ag"
export async function swap(inputMint: string, outputMint: string, qty: number) {
    let quoteConfig = {
  method: 'get',
  maxBodyLength: Infinity,
  url: `${JUP_URL}/swap/v1/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${qty}&slippageBps=50&feeBps=0&onlyDirectRoutes=false`,
  headers: { 
    'Accept': 'application/json'
  }
};

const response = await axios.request(quoteConfig)

let config = {
  method: 'post',
  maxBodyLength: Infinity,
  url: 'https://lite-api.jup.ag/swap/v1/swap',
  headers: { 
    'Content-Type': 'application/json', 
    'Accept': 'application/json'
  },
  data : response.data
};

axios.request(config)
.then((response) => {
  console.log(JSON.stringify(response.data));
})
.catch((error) => {
  console.log(error);
});






}
