import React, { useEffect, useRef, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Doc = () => {
  const docRef = useRef();
  const [userId, setUserId] = useState(null);
  const [dbData, setDbData] = useState(null);

 const handlePrint = async () => {
  const element = docRef.current;

  // Capture the element as canvas
  const canvas = await html2canvas(element, { scale: 2 });
  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  // Calculate height of the image in PDF units
  const imgProps = pdf.getImageProperties(imgData);
  const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

  let heightLeft = imgHeight;
  let position = 0;

  // Add first page
  pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
  heightLeft -= pdfHeight;

  // Add extra pages if content is longer than one page
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;
  }

  pdf.save('documentation.pdf');
};
  // Get the user ID
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("http://localhost:3001/get_id", {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        console.log(data);
        setUserId(data.userid);
        console.log("User ID:", data.userid);
        fetch("http://localhost:3001/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        query: `
          query get_db($id: ID!) {
            get_db(id: $id) {
              id
              db_name
              admin
              sub_admin
              members
              data
            }
          }
        `,
        variables: { id: data.userid }
      })
    })
      .then(res => res.json())
      .then(response => {
        
        setDbData(response.data.get_db);
        console.log("Database:", response.data.get_db);
      })
      .catch(err => console.error("Error fetching database:", err));
      })
      
      .catch(err => console.error(err));
  }, []);

  // Fetch database info once userId is available
  

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <button
                onClick={handlePrint}
                style={{ marginBottom: '20px', padding: '10px', fontSize: '16px' }}
            >
                Export as PDF
            </button>

            {/* Wrap all printable content in the ref */}
            <div ref={docRef}>
               {dbData && (
  <>
    <h2>Database Info</h2>
    <p><strong>ID:</strong> {dbData.id}</p>
    <p><strong>Name:</strong> {dbData.db_name}</p>
    <p><strong>Admin:</strong> {dbData.admin}</p>
    <p><strong>Sub Admins:</strong> {dbData.sub_admin.length > 0 ? dbData.sub_admin.join(", ") : "None"}</p>
    <p><strong>Members:</strong> {dbData.members.length > 0 ? dbData.members.join(", ") : "None"}</p>

    <h3>Tables</h3>
    {dbData.data.map((table, tIndex) => (
      <div key={tIndex} style={{ marginBottom: "20px" }}>
        <p><strong>Table Name:</strong> {table.table_name}</p>
        <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "10px" }}>
          <thead>
            <tr>
              <th style={{ border: "1px solid #ccc", padding: "5px" }}>Column Name</th>
              <th style={{ border: "1px solid #ccc", padding: "5px" }}>Datatype</th>
              <th style={{ border: "1px solid #ccc", padding: "5px" }}>Constraint</th>
              <th style={{ border: "1px solid #ccc", padding: "5px" }}>Key</th>
            </tr>
          </thead>
          <tbody>
            {table.columns.map((col, cIndex) => (
              <tr key={cIndex}>
                <td style={{ border: "1px solid #ccc", padding: "5px" }}>{col.column_name}</td>
                <td style={{ border: "1px solid #ccc", padding: "5px" }}>{col.datatype}</td>
                <td style={{ border: "1px solid #ccc", padding: "5px" }}>{col.constraint}</td>
                <td style={{ border: "1px solid #ccc", padding: "5px" }}>{col.key}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h4>Dynamic Add Data Example:</h4>
        <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px' }}>
          {`let data = {
  db_id: "${dbData.id}",
  tables: [
    {
      table_name: "${table.table_name}",
      data: [
        ${table.columns.map(col => `{ column_name: "${col.column_name}", data_to_insert: "VALUE", userid }`).join(",\n        ")}
      ]
    }
  ]
}`}
        </pre>

        <h4>Dynamic Find Example:</h4>
        <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px' }}>
          {`let data = {
  db_id: "${dbData.id}",
  tables: [
    { table_name: "${table.table_name}", unique: userid }
  ]
}`}
        </pre>

        <h4>Dynamic Update Example:</h4>
        <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px' }}>
          {`let data = {
  db_id: "${dbData.id}",
  tables: [
    {
      table_name: "${table.table_name}",
      unique: userid,
      data: [
        ${table.columns.map(col => `{ column_name: "${col.column_name}", data_to_insert: "NEW_VALUE", userid }`).join(",\n        ")}
      ]
    }
  ]
}`}
        </pre>
      </div>
    ))}
  </>
)}

                <h1>JWT Token Authentication Documentation</h1>

                <p>
                    This system uses JWT token authentication. A token is given after login
                    when the user navigates to the home page.
                </p>

                <p>
                    To perform any CRUD operations, you will need the <strong>userid</strong>.
                    To get it, send a request to: <code>http://localhost:3001/get_id</code>
                </p>

                <h2>Adding Data to Database</h2>
                <p>Send the following variable structure to the GraphQL endpoint:</p>

                <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px' }}>
                    {`let data = {
  db_id: "given in documentation",
  tables: [
    {
      table_name: "table name from EHR data to operate on",
      data: [
        { column_name: "column1", data_to_insert: "value1", userid },
        { column_name: "column2", data_to_insert: "value2", userid },
        { column_name: "column3", data_to_insert: "value3", userid }
      ]
    }
  ]
}`}
                </pre>

                <p>Fetch example:</p>
                <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px' }}>
                    {`fetch("http://localhost:3001/graphql", {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
    "Authorization": \`Bearer \${token}\`
  },
  body: JSON.stringify({
    query: \`
      mutation add_row($data: JSON!) {
        add_row(data: $data) {
          id
          db_name
          data
        }
      }
    \`,
    variables: { data }
  })
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));`}
                </pre>

                <h2>Finding Data</h2>
                <p>To find any row in any table, send:</p>

                <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px' }}>
                    {`let data = {
  db_id: "given in documentation",
  tables: [
    { table_name: "table1", unique: userid },
    { table_name: "table2", unique: userid }
  ]
}

fetch("http://localhost:3001/graphql", {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
    "Authorization": \`Bearer \${token}\`
  },
  body: JSON.stringify({
    query: \`
      mutation find($data: JSON!) {
        find(data: $data)
      }
    \`,
    variables: { data }
  })
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));`}
                </pre>

                <h2>Updating Data</h2>
                <p>To update any row in any table, use:</p>

                <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '5px' }}>
                    {`let data = {
  db_id: "given in documentation",
  tables: [
    {
      table_name: "table1",
      unique: userid,
      data: [{ column_name: "col1", data_to_insert: "xyz", userid }]
    },
    {
      table_name: "table2",
      unique: userid,
      data: [{ column_name: "col2", data_to_insert: "xyz", userid }]
    }
  ]
}

fetch("http://localhost:3001/graphql", {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
    "Authorization": \`Bearer \${token}\`
  },
  body: JSON.stringify({
    query: \`
      mutation update($data: JSON!) {
        update(data: $data)
      }
    \`,
    variables: { data }
  })
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));`}
                </pre>
            </div>
        </div>
    );
};

export default Doc;
