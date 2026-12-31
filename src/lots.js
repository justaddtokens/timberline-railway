// The same addresses drive scenery, model export and the building count test.
// Coordinates are centered on the ground floor, with the front facing +Z.
export const lots=[]
function lot(area,x,z,width,depth,turn,plan){
 const [name,style,floors,goods]=plan
 lots.push({area,x,z,width,depth,turn,name,style,floors,goods,id:lots.length})
}

const blocks=[
 [
   ['Maple House','villa',3],['Rose Cottage','gable',2],['Bell Court','brick',3],
   ['Button Box','terrace',3,'toys'],['Grove Lodge','porch',2],
   ['Tulip House','gable',3],['Sunny Steps','villa',2],['Lace House','terrace',3],
   ['Castle Toys','brick',4,'toys'],['Blue Bird','villa',3,'flowers']
 ],
 [
   ['Little Limes','shutters',3,'fruit'],['Town Post','brick',3,'post'],
   ['Patchwork','gable',2,'fabric'],['Ribbon Row','villa',4],['West End','terrace',3],
   null,['Daisy Days','shutters',3,'flowers'],['The Clock Shop','brick',4,'clocks'],
   ['Peppermint','deco',3,'sweets'],['Bonnet Hill','gable',3]
 ],
 [
   null,null,null,['Parcel House','brick',3,'post'],['Cedar Walk','porch',2],
   null,null,null,['North Lodge','terrace',3],['Paper Plane','gable',2,'books']
 ]
]
for(const [j,row] of blocks.entries())for(const [i,plan] of row.entries()){
 if(!plan)continue
 const x=(i<5?-1:1)*[8.8,19.5,26.4,38.5,45.7][i%5]
 const width=[5.18,6.17,6.23,6.04,6.23][i%5]
 lot('town',x,[-18,-3,12][j],width,[5.82,6.03,5.54][j],j===2?Math.PI:0,plan)
}
lot('town',-33,26,7.18,7.12,Math.PI,['Union Hotel','brick',4,'hotel'])
lot('town',-41.2,26,7.18,7.12,Math.PI,['Travel Goods','terrace',3,'fabric'])
lot('town',41.2,26,7.18,7.12,Math.PI,['Toy Trains','brick',3,'trains'])
const mews=[
 ['Poppy Lane','porch',2],['Ginger House','brick',2],['Jasmine','shutters',2],
 ['The Florist','gable',2,'flowers'],['Parcels','brick',2,'post'],
 ['Pear Tree','porch',2],['Marigold','villa',2],['Elm House','terrace',2]
]
mews.forEach((p,i)=>lot('town',[-44,-36,-28,-20,20,28,36,44][i],62,6.48,6.12,0,p))
const harbor=[
 ['Marina Hotel','deco',4,'hotel'],['Sand Dollar','shutters',3],['Boat Works','warehouse',2,'boats'],
 ['Gelato','deco',3,'sweets'],['Harbor House','villa',3],['The Sail Loft','warehouse',3,'fabric'],
 ['Sea Glass','deco',2,'toys'],['The Lookout','shutters',3]
]
harbor.forEach((p,i)=>lot('harbor',-26.8+i*6.7,145.1,5.93,6.05,0,p))
lot('ridge',-117,-96,6.69,6,.15,['Snowdrop Inn','chalet',3,'hotel'])
lot('ridge',-100,-98,6.45,6,.15,['Fir Tree','chalet',2])
lot('ridge',-126.7,-94.8,6.21,5.75,.15,['Alpine Outfitters','chalet',2,'skis'])
lot('farm',-212,91,10.7,9.38,.14,['Sunflower Farm','farm',2])
