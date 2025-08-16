import React, { useEffect, useRef, useState } from 'react'
import './right.css'
import { useSelector } from 'react-redux';



// let dummyTable = [
//   {
//     column: "id",
//     rows: [1, 2, 3, 4]
//   },
//   {
//     column: "name",
//     rows: ["Alice", "Bob", "Charlie", "Diana"]
//   },
//   {
//     column: "email",
//     rows: [
//       "alice@example.com",
//       "bob@example.com",
//       "charlie@example.com",
//       "diana@example.com"
//     ]
//   },
//   {
//     column: "is_active",
//     rows: [true, false, true, true]
//   }
// ];



const Right = () => {
    let token = localStorage.getItem("token");
    let db = useSelector((state) => state.db);
    let [table, settable] = useState([]);
    let [toggle, settoggle] = useState(false);
    let [handle, sethandle] = useState(false)
    let [members, settmembers] = useState([])
    let [edit, setedit] = useState(false)
    let [admin, setadmin] = useState('');
    let set_as_admin = (member) => {
        if (member.role === 'admin') return;
        fetch(``, {
            method: 'PUT',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(member)
        })
            .then(res => res.json())
            .then(data => {
                console.log(data);
                if (data.msg) {

                }
            })
            .catch(err => console.error(err))
    }
    let set_as_member = (member) => {
        if (member.role === 'member') return;
        fetch(``, {
            method: 'PUT',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(member)
        })
            .then(res => res.json())
            .then(data => {
                console.log(data);
                if (data.msg) {

                }
            })
            .catch(err => console.error(err))
    }
    let remove_member = (member) => {
        fetch(``, {
            method: 'DELETE',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(member)
        })
            .then(res => res.json())
            .then(data => {
                console.log(data);
                if (data.msg) {

                }
            })
            .catch(err => console.error(err))
    }
    let [add_column, set_column] = useState(false);

    useEffect(() => {
        fetch('http://localhost:3001/get_db_data', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                db
            })
        })
            .then(res => res.json())
            .then(data => {

                if (data.msg) {
                    console.log(data.info);
                    settable(data.info.data)
                    settmembers(data.info.members)
                    setadmin(data.info.admin)
                    set_act_table(data.info.data[0])
                }
            })
            .catch(err => console.error(err));
    }, [])

    let searchRef = useRef()
    let add_user = () => {
        let input = searchRef.current.value;
        if (input.length === 0) {
            return;
        }
        fetch('', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                input
            })
        })
            .then(res => res.json())
            .then(data => {
                console.log(data);
                if (data.msg) {

                }
            })
            .catch(err => console.error(err));
    }

    let [datatype, setdatatype] = useState('');
    let [constraint, setconstraint] = useState('');
    let [key, setkey] = useState('');

    let column = useRef()
    function fetchdata() {
         fetch('http://localhost:3001/get_db_data', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                db
            })
        })
            .then(res => res.json())
            .then(data => {

                if (data.msg) {
                    console.log(data.info);
                    settable(data.info.data)
                    settmembers(data.info.members)
                    setadmin(data.info.admin)
                }
            })
            .catch(err => console.error(err));
    }
   

    let [act_table, set_act_table] = useState({});
    let [add_table, setadd_table] = useState(false);
    let table_name = useRef()
     let Addcolumn = () => {
        let column_name = column.current.value;
        if (column_name.length === 0) {
            return;
        }
        if(datatype.length===""||constraint.length===""||key.length==="") return
        fetch('http://localhost:3001/add_column', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                column_name,
                datatype,
                constraint,
                key,
                db,
                act_table
            })
        })
            .then(res => res.json())
            .then(data => {
                console.log(data);
                if (data.msg) {
                    set_act_table(data.table)
                    fetchdata()
                }
            })
            .catch(err => console.error(err));
    }
    let Addtable = () => {
        console.log("token is", token)
        fetch('http://localhost:3001/add_table', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                input: table_name.current.value,
                db
            })
        })
            .then(res => res.json())
            .then(data => {
                console.log(data);
                if (data.msg) {
                    // fetchdata()
                    let newTable = {
                        table_name: table_name.current.value,
                        columns: [] // or whatever default
                    };
                    settable([...table, newTable]);
                }
            })
            .catch(err => console.error(err));
    }

    
    return (
        <div className='right_con'>
            <div className='right_nav'>
                <button onClick={() => { settoggle(!toggle) }}>Add</button>
                {toggle && <div calssName='add_con'>
                    <input ref={searchRef} onKeyDown={(e) => { if (e.key === "Enter") add_user() }} type="text" placeholder='Enter the name of the user' />
                </div>}

                <button onClick={() => { sethandle(!handle) }}>Manage Members</button>
                {handle && <div className='manage_con'>
                    <div>
                        <p>{admin}</p>
                    </div>

                    {members && members.map((mem, index) => {
                        return (
                            <div key={index}>
                                <p>{mem.name}<strong>{mem.role}</strong></p>
                                <button onClick={() => { setedit(!edit) }}>Edit</button>
                                {edit && (
                                    <>
                                        <div>
                                            <button onClick={() => { set_as_admin(mem) }}>Sub-Admin</button>
                                            <button onClick={() => { set_as_member(mem) }}>Member</button>
                                        </div>
                                    </>
                                )}
                                <button onClick={() => { remove_member(mem) }}>Remove</button>
                            </div>
                        )
                    })}
                </div>}
            </div>


            <div className='sub_top_nav'>

                <div style={{ display: 'flex', flexDirection: 'row', boxSizing: 'border-box', backgroundColor: 'red', width: '70%',gap:'10px',overflowX:'auto',whiteSpace:'nowrap' }}>
                    {table && table.map((tab, index) => {
                        console.log(tab)
                        return (
                            <div onClick={() => { set_act_table(tab) }} key={index}>
                                <p>{tab.table_name}</p>
                            </div>
                        )
                    })}
                </div>


                <div>
                    <button onClick={() => { setadd_table(!add_table) }}>Add Table</button>
                    {add_table && (<>
                        <input ref={table_name} type="text" placeholder='Enter the name of the table' />
                        <button onClick={Addtable}>Add</button>
                    </>)}
                </div>

            </div>


            <div className='right_main'>


                <div className='side_nav'>
                    <button onClick={() => { set_column(!add_column) }}>+</button>
                    {add_column && <>
                        <div style={{ display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                            <input ref={column} type="text" placeholder='Enter the name of the column' />
                            <div style={{ display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                                

                                <select value={datatype} onChange={(e) => { setdatatype(e.target.value) }}>
                                    <option value="">Select a datatype</option>
                                    <option value="INT">INT</option>
                                    <option value="VARCHAR">VARCHAR</option>
                                    {/* <option value="TEXT">TEXT</option>
                                    <option value="FLOAT">FLOAT</option>
                                    <option value="DOUBLE">DOUBLE</option>
                                    <option value="DATE">DATE</option>
                                    <option value="TIME">TIME</option>
                                    <option value="DATETIME">DATETIME</option>
                                    <option value="TIMESTAMP">TIMESTAMP</option> */}
                                    <option value="BOOLEAN">BOOLEAN</option>
                                    <option value="JSON">JSON</option>
                                    {/* <option value="BLOB">BLOB</option> */}
                                </select>
                                <select value={constraint} onChange={(e) => { setconstraint(e.target.value) }}>
                                    <option value="">Select a constraint</option>
                                    <option value="NOT NULL">NOT NULL</option>
                                    <option value="UNIQUE">UNIQUE</option>
                                    {/* <option value="DEFAULT">DEFAULT</option>
                                    <option value="AUTO_INCREMENT">AUTO_INCREMENT</option>
                                    <option value="CHECK">CHECK</option> */}

                                </select>
                                <select value={key} onChange={(e) => { setkey(e.target.value) }}>
                                    <option value="">Select Key Type</option>
                                    <option value="PRIMARY KEY">PRIMARY KEY</option>
                                    <option value="FOREIGN KEY">FOREIGN KEY</option>
                                    <option value="UNIQUE KEY">UNIQUE KEY</option>
                                    {/* <option value="INDEX">INDEX</option>
                                    <option value="FULLTEXT">FULLTEXT</option>
                                    <option value="SPATIAL">SPATIAL</option> */}
                                    <option value="NONE">None</option>
                                </select>
                            </div>
                            <button onClick={Addcolumn}>Add column</button>
                        </div>
                    </>}
                </div>


                <div className='table_con'>

                    <table className='table'>
                        {act_table?.columns?.length > 0 ?(<>

                            {act_table.columns.map((item, index) => {
                                return (<>
                                    <div>
                                    <thead key={index}>
                                        <tr>
                                            <th>{item.column_name}</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {item.rows.map((data, index) => {
                                            console.log("asdada",data)
                                            return (
                                                <tr key={`row ${index}`}>
                                                     {typeof data === "boolean" ? (data ? "true" : "false") : data}
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                    </div>
                                </>)
                            })}

                        </>) : (<>
                            Add columns
                        </>)}
                    </table>


                </div>


            </div>
        </div>
    )
}

export default Right