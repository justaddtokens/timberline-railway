import {cyl,box,local,PI} from './world.js'

// One profile for the milk stand, the loading platform and the moving wagon.
// y is the bearing surface, including the foot ring under the churn.
export function churn(x,y,z,turn=0){
 local(x,y,z,turn,()=>{
  const rim=0x636762
  cyl(0,.468,0,.349,.854,0xc1c8c2,.333,24)
  cyl(0,.968,0,.335,.166,0x939c9a,.224,24)
  cyl(0,1.124,0,.219,.157,0xb5bcb7,.219,20)
  for(const [h,r,t] of [[.043,.367,.085],[.132,.356,.029],[.788,.349,.045],[.886,.346,.033],[1.199,.275,.075]]){
    cyl(0,h,0,r,t,rim,r,24)
  }
  cyl(0,1.259,0,.272,.061,0x9aa29b,.218,24)
  for(const k of [-1,1]){
    box(k*.089,1.337,0,.031,.108,.066,rim)
    for(let j of [-1,1])box(k*.367,.787,j*.096,.133,.053,.033,rim)
    cyl(k*.426,.787,0,.031,.251,rim,.031,8,PI/2)
  }
  box(0,1.389,0,.211,.038,.066,0x3c413e)
 })
}
