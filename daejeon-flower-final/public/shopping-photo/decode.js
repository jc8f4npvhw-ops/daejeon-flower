// libheif-js 1.23.7 • https://github.com/catdad-experiments/libheif-js
importScripts('./libheif.js')
self.onmessage=async({data:bytes})=>{
 try{
  const lib=typeof libheif==='function'?await libheif():libheif
  const photos=new lib.HeifDecoder().decode(new Uint8Array(bytes))
  const image=photos.find(p=>p.is_primary?.())||photos[0]
  const width=image.get_width(),height=image.get_height()
  if(width<=0||height<=0||width*height>52000000)throw Error()
  image.display({width,height,data:new Uint8ClampedArray(width*height*4)},result=>{
   if(!result)return self.postMessage(null)
   self.postMessage({width,height,data:result.data},[result.data.buffer])
  })
 }catch{self.postMessage(null)}
}
