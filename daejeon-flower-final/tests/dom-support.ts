export function browserDialogs(w:any){
 const proto=w.HTMLDialogElement.prototype
 proto.showModal??=function(){this.setAttribute('open','')}
 proto.close??=function(){if(this.hasAttribute('open')){this.removeAttribute('open');this.dispatchEvent(new w.Event('close'))}}
 w.HTMLElement.prototype.scrollIntoView??=()=>{}
}
