import React from 'react'
import Left from './left/Left'
import Right from './right/Right'
import './main.css'
import { useSelector } from 'react-redux'
const Main = () => {
  let act_db = useSelector((state) => state.db);
  console.log(act_db);
  return (
    <>
    <div className='main_con'>
    <Left/>
   {act_db && <Right/>}
    </div>
    </>
  )
}

export default Main