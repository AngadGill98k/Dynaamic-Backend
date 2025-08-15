import React, {  useEffect, useRef, useState } from 'react'
import './left.css'
import { useDispatch, useSelector } from 'react-redux';
import { setdb } from '../../../redux/slices/act_db';
const Left = () => {
    const token = localStorage.getItem("token");

    let searchRef=useRef('')
    let [list,setlist]=useState([])
    useEffect(() => {
        fetch('http://localhost:3001/get_db', {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
             'Authorization': `Bearer ${token}`
          }
        })
        .then(res => res.json())
        .then(data => {
          console.log(data);
          if(data.msg){
            console.log(data.list);
            setlist(data.list)
          }
        })
        .catch(err => console.error(err));
    },[])

    let dispatch=useDispatch()

    let addDb=()=>{
      console.log("otken is",token)
      console.log("dta typr of",typeof token)
      
        fetch('http://localhost:3001/add_db', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
             'Authorization': `Bearer ${token}`
          },
          body:JSON.stringify({
            input:searchRef.current.value
          })
        })
        .then(res => res.json())
        .then(data => {
          console.log(data);
          if(data.msg){
            console.log(data.list);
            setlist([...list,data.list])
          }
        })
        .catch(err => console.error(err));
        
    }
  return (
    <>
    <div className='left_con'>
            
            <input onKeyDown={(e) => { if (e.key === "Enter") { addDb() } }}  ref={searchRef} type='text' placeholder='Add'/>

            {list ? (<>
            <ul style={{listStyle:'none',padding:0}}>
            {list.map((item,index)=>{
                return(
                <li key={index}>
                        <div style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}} onClick={()=>{dispatch(setdb({id:item.id}))}}>
                            {item.db_name}
                        </div>
                </li>
                )
            })}</ul>
            </>):(<>
            No db 
            </>)}
    </div>
    </>
  )
}

export default Left