// Always re-encode locally, including images with missing or inaccurate MIME labels.
async function heif(file:File):Promise<HTMLCanvasElement>{
 const bytes=await file.arrayBuffer()
 const worker=new Worker('/shopping-photo/decode.js')
 try{
  const image=await new Promise<ImageData>((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error()),45000)
   worker.onerror=()=>{clearTimeout(timeout);reject(Error())}
   worker.onmessage=({data})=>{
    clearTimeout(timeout)
    try{resolve(new ImageData(data.data,data.width,data.height))}catch(e){reject(e)}
   }
   worker.postMessage(bytes,[bytes])
  })
  const canvas=document.createElement('canvas')
  canvas.width=image.width;canvas.height=image.height
  canvas.getContext('2d')!.putImageData(image,0,0)
  return canvas
 }finally{worker.terminate()}
}
export async function shoppingPhoto(file:File){
 if(!file.size||file.size>32*1024*1024)throw Error('32MB 이하의 사진을 선택해 주세요.')
 const url=URL.createObjectURL(file)
 let input:HTMLImageElement|HTMLCanvasElement=new Image()
 try{
  input.src=url
  try{await input.decode()}catch{
   const header=await file.slice(4,12).text()
   if(!header.startsWith('ftyp')&&!/\.hei[cf]$/i.test(file.name))throw Error('사진을 읽지 못했어요. JPG 또는 PNG 사진을 선택해 주세요.')
   try{input=await heif(file)}catch{throw Error('고효율 사진을 열지 못했어요. JPG로 저장하거나 화면을 캡처해 올려 주세요.')}
  }
  const width=input instanceof HTMLImageElement?input.naturalWidth:input.width
  const height=input instanceof HTMLImageElement?input.naturalHeight:input.height
  const canvas=document.createElement('canvas')
  for(const size of [1600,1280,960,640]){
   const ratio=Math.min(1,size/Math.max(width,height))
   canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio))
   const ctx=canvas.getContext('2d')
   if(!ctx||!width||!height)break
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.drawImage(input,0,0,canvas.width,canvas.height)
   const data=canvas.toDataURL('image/jpeg',.86)
   if(/^data:image\/(jpeg|png|webp);base64,/.test(data)&&data.length<5300000)return data
  }
  throw Error('사진을 줄이지 못했어요. 더 작은 사진을 선택해 주세요.')
 }finally{URL.revokeObjectURL(url)}
}
