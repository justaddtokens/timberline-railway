import {PI,local} from './world.js'
import {bakery,market,bookshop,cafe} from './shops.js'
import {lots} from './lots.js'
import {building} from './buildings.js'

// Both exports and the turntable use street level and face forward along +Z.
export const catalog=[
 {name:'Station Bakery',area:'town',style:'Victorian',make:()=>local(0,0,0,PI,()=>bakery(0,0,0))},
 {name:'Citrus Market',area:'town',style:'Riviera',make:()=>market(0,0,0)},
 {name:'Summit Books',area:'ridge',style:'Alpine',make:()=>bookshop(0,0,0)},
 {name:'Pier Cafe',area:'harbor',style:'Art Deco',make:()=>cafe(0,0,0)},
 ...lots.map(p=>({...p,make:()=>building(p)}))
]
