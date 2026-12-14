import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {DropdownMenu,ContextMenu} from '@xunserver/xui'
const params=new URLSearchParams(location.search)
const M=params.get('kind')==='context'?ContextMenu:DropdownMenu
document.documentElement.dataset.xTheme='trading-dark'
function App(){
 const [max,setMax]=useState(205), [enabled,setEnabled]=useState(true), [transform,setTransform]=useState('translateY(1px)')
 window.setMenuWidth=setMax
 window.setKeepInView=setEnabled
 window.setMenuTransform=setTransform
 return <div style={{position:'fixed',left:'35%',top:'46%'}}>
  <M.Root>
   <M.Trigger tabIndex={0}>Launch</M.Trigger>
   <M.Content style={{width:288}}>
    <M.Sub><M.SubTrigger>Nested</M.SubTrigger>
     <M.SubContent distance={params.has("tight")?100:0} style={{maxWidth:max,transform}} keepInView={enabled} viewportPadding={{top:100,bottom:100,left:Number(params.get('pad')||8),right:Number(params.get('pad')||8)}}>
      {Array.from({length:30},(_,i)=><M.Item key={i}>{i===29?'A'.repeat(80):'Sub '+i}</M.Item>)}
     </M.SubContent>
    </M.Sub>
    {Array.from({length:30},(_,i)=><M.Item key={i}>{i===29?'A'.repeat(80):'Root '+i}</M.Item>)}
   </M.Content>
  </M.Root>
 </div>
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
