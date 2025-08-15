import logo from './logo.svg';
import './App.css';
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { setsocket } from './redux/slices/socket';
import { useSelector, useDispatch } from 'react-redux';

function App() {
  let dispatch = useDispatch();
  let socketref = useRef()
  let socket = useSelector((state) => state.socket.id);
  let token=localStorage.getItem("token")
  let [userid, setuserid] = useState(1)
  useEffect(() => {
    socketref.current = io("http://localhost:3001")
    socketref.current.on('connect', () => {
      dispatch(setsocket({ id: socketref.current.id }));
      console.log('Connected with ID:', socketref.current.id);
    });
    let token=localStorage.getItem("token")
    console.log(token)
    fetch('http://localhost:3001/get_id', {
      method: 'get',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      
    })
      .then(res => res.json())
      .then(data => {
        console.log(data);
        setuserid(data.id)
      })
      .catch(err => console.error(err));
    return () => {
      socketref.current.disconnect();
    }
  }, []);
  useEffect(() => {
    console.log(socket);
  }, [socket])
  let handlerow = () => {
    let data = {
      db_id: 1,
      tables: [
        {
          table_name: "table2",
          data: [{
            column_name: "col3",
            data_to_insert: "33",
            userid
          },
          {
            column_name: "col2",
            data_to_insert: "22",
            userid
          },
          {
            column_name: "col1",
            data_to_insert: "11",
            userid
          }]
        }
        ,

      ],

    }
    fetch("http://localhost:3001/graphql", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        query: `
      mutation add_row($data: JSON!) {
        add_row(data: $data) {
          id
          db_name
          data
        }
      }
    `,
        variables: {
          data // <-- matches backend argument name exactly
        }
      })
    })
      .then(res => res.json())
      .then(data => console.log(data))
      .catch(err => console.error(err));


  }
  let handlefind = () => {
    let data = {
      db_id: 1,
      tables: [
        {
          table_name: "table1",
          unique: userid,

        },
        {
          table_name: "table2",
          unique: userid,
        }
      ]
    }
    fetch("http://localhost:3001/graphql", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        query: `
      mutation find($data: JSON!) {
        find(data: $data)
      }
    `,
        variables: { data }
      })
    })
      .then(res => res.json())
      .then(data => console.log(data))
      .catch(err => console.error(err));
  }
  let handleupdate = () => {
    let data = {
      db_id: 1,
      tables: [
        {
          table_name: "table1",
          unique: userid,
          data: [{
            column_name: "col1",
            data_to_insert: "111111111111111111",
            userid
          }]
        },
        {
          table_name: "table2",
          unique: userid,
          data: [{
            column_name: "col1",
            data_to_insert: "1111111111111111111111111111",
            userid
          }]
        }
      ]
    }
    fetch("http://localhost:3001/graphql", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        query: `
      mutation update($data: JSON!) {
        update(data: $data)
      }
    `,
        variables: { data }
      })
    })
      .then(res => res.json())
      .then(data => console.log(data))
      .catch(err => console.error(err));
  }
 
  return (
    <>
      <button onClick={handlerow}>add row</button>
      <button onClick={handlefind}>find anything</button>
      <button onClick={handleupdate}>update</button>
      {socket}
    </>
  );
}

export default App;
