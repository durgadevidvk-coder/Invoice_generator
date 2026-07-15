
import "./App.css";
import { useState, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


function App() {
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [subtotal, setSubtotal] = useState(0);
  const [totalGST, setTotalGST] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
 
const [invoiceItems, setInvoiceItems] = useState([
  {
    id: 1,
    description: "",
    quantity: 1,
    price: 0,
     category: "general",
      autoDetected: false,
  },
]);

const handleCategoryChange = (id, category) => {
  setInvoiceItems(
    invoiceItems.map((item) =>
      item.id === id
        ? {
            ...item,
            category,
            autoDetected: false,
          }
        : item
    )
  );
};


const addNewItem = () => {
  const newItem = {
    id: Date.now(),
    description: "",
    quantity: 1,
    price: 0,
     category: "general",
      autoDetected: false,
  };

  setInvoiceItems([...invoiceItems, newItem]);
};
const removeItem = (id) => {
  setInvoiceItems(
    invoiceItems.filter((item) => item.id !== id)
  );
};
const generatePDF = () => {
  const doc = new jsPDF();

  // ==========================
  // SHOP HEADER
  // ==========================
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(0, 102, 204);
  doc.text("ABC MULTISHOP", 105, 18, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);

  doc.text("123, Main Road, Madurai - 625001", 105, 26, {
    align: "center",
  });
  doc.text("Phone: +91 98765 43210", 105, 32, {
    align: "center",
  });
  doc.text("Email: abcproducts@gmail.com", 105, 38, {
    align: "center",
  });
  doc.text("GSTIN: 33ABCDE1234F1Z5", 105, 44, {
    align: "center",
  });

  doc.line(15, 50, 195, 50);

  // ==========================
  // INVOICE TITLE
  // ==========================
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("TAX INVOICE", 105, 60, { align: "center" });

  // ==========================
  // INVOICE DETAILS
  // ==========================
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  doc.text(`Invoice Number : ${invoiceNumber}`, 15, 72);
  doc.text(`Invoice Date : ${invoiceDate}`, 140, 72);

  // ==========================
  // CUSTOMER DETAILS
  // ==========================
  doc.setFont("helvetica", "bold");
  doc.text("Customer Details", 15, 85);

  doc.setFont("helvetica", "normal");
  doc.text(`Name : ${clientName}`, 15, 93);
  doc.text(`Address : ${clientAddress}`, 15, 101);

  // ==========================
  // TABLE DATA
  // ==========================
  const tableData = invoiceItems.map((item) => [
    item.description,
    item.category,
    item.quantity,
    `Rs. ${item.price.toFixed(2)}`,
    `Rs. ${calculateItemTotal(
      item.quantity,
      item.price
    ).toFixed(2)}`
  ]);

  // ==========================
  // TABLE
  // ==========================
  autoTable(doc, {
    startY: 110,

    head: [[
      "Description",
      "Category",
      "Quantity",
      "Price",
      "Total"
    ]],

    body: tableData,

    theme: "grid",

    headStyles: {
      fillColor: [0, 102, 204],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center"
    },

    bodyStyles: {
      halign: "center"
    },

    alternateRowStyles: {
      fillColor: [245, 245, 245]
    }
  });

  // ==========================
  // TOTALS
  // ==========================
  const finalY = doc.lastAutoTable.finalY + 15;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  doc.text(
    `Subtotal : Rs. ${subtotal.toFixed(2)}`,
    130,
    finalY
  );

  doc.text(
    `GST : Rs. ${totalGST.toFixed(2)}`,
    130,
    finalY + 10
  );

  doc.setTextColor(0, 128, 0);
  doc.setFontSize(14);

  doc.text(
    `Grand Total : Rs. ${grandTotal.toFixed(2)}`,
    130,
    finalY + 22
  );

  doc.setTextColor(0, 0, 0);

  doc.line(15, finalY + 30, 195, finalY + 30);

  // ==========================
  // FOOTER
  // ==========================
  doc.setFont("helvetica", "italic");
  doc.setFontSize(11);

  doc.text(
    "Thank you for your business!",
    15,
    finalY + 42
  );

  doc.setFont("helvetica", "bold");

  doc.text(
    "Authorized Signature",
    140,
    finalY + 42
  );

  // ==========================
  // SAVE PDF
  // ==========================
  doc.save(`${invoiceNumber}.pdf`);
};
const calculateItemTotal = (quantity, price) => {
  return quantity * price;
};
const autoDetectCategory = (description) => {
  const text = description.toLowerCase();

  if (
    text.includes("cement") ||
    text.includes("steel") ||
    text.includes("brick") ||
    text.includes("sand") ||
    text.includes("paint") ||
    text.includes("pipe") ||
    text.includes("tiles") ||
    text.includes("wood")
  ) {
    return "materials";
  }

  if (
    text.includes("consulting") ||
    text.includes("website") ||
    text.includes("design") ||
    text.includes("maintenance") ||
    text.includes("installation") ||
    text.includes("repair") ||
    text.includes("cleaning")
  ) {
    return "services";
  }

  return "general";
};

const handleItemChange = (id, field, value) => {
  setInvoiceItems(
    invoiceItems.map((item) => {
      if (item.id === id) {
        const updatedItem = {
          ...item,
          [field]:
            field === "quantity" || field === "price"
              ? Number(value)
              : value,
        };

        // Auto detect category when description changes
        if (field === "description") {
          const detectedCategory = autoDetectCategory(value);
          updatedItem.category = detectedCategory;
          updatedItem.autoDetected = true;
        }

        return updatedItem;
      }

      return item;
    })
  );
};
const taxRates = {
  general: 0.18,
  materials: 0.28,
  services: 0.12,
};

useEffect(() => {
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  setInvoiceNumber(`INV-${randomNumber}`);

  const today = new Date().toISOString().split("T")[0];
  setInvoiceDate(today);
}, []);


useEffect(() => {
  let total = 0;
  let gstTotal = 0;

  invoiceItems.forEach((item) => {

    const itemTotal = calculateItemTotal(
      item.quantity,
      item.price
    );

    total += itemTotal;

    const gstRate = taxRates[item.category] || 0;

    
 gstTotal += itemTotal * gstRate;
    
  });

  // Update subtotal
  setSubtotal(total);

  // Update GST
  setTotalGST(gstTotal);

  // Calculate final grand total
  setGrandTotal(total + gstTotal);

}, [invoiceItems]);

// Calculate grand total
  return (
    <div className='invoice-container'>
     <h1>Invoice</h1>

     <div className="shop-header">
  <h1>ABC multishop</h1>

  <p>123, Main Road, Madurai - 625001</p>

  <p>Phone: +91 98765 43210 | Email: abcproducts@gmail.com</p>

  <p>GSTIN: 33ABCDE1234F1Z5</p>

  <hr />
</div>

<h2 className="section-title">Invoice Details</h2>
     <div className='invoice-header'>
     <div className="input-group">
  <label>Invoice Number</label>
  <input
    type="text"
    value={invoiceNumber}
    readOnly
  />
</div>
        <div className="input-group">
  <label>Invoice Date</label>
  <input
    type="date"
    value={invoiceDate}
    onChange={(e) => setInvoiceDate(e.target.value)}
  />
</div>
     </div>
<h2 className="section-title">Customer Details</h2>
      <div className="client-info">
        <input
          type="text"
          placeholder="Client Name"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Client Address"
          value={clientAddress}
          onChange={(e) => setClientAddress(e.target.value)}
        />
      </div>
        <table className="items-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Category</th>

            <th>Quantity</th>
            <th>Price</th>
            <th>Total</th>
              <th>Action</th>
          </tr>
        </thead>
<tbody>
  {invoiceItems.map((item) => (
    <tr key={item.id}>
      <td>
        <input
          type="text"
          placeholder="Item Description"
          value={item.description}
          onChange={(e) =>
            handleItemChange(item.id, "description", e.target.value)
          }
        />
      </td>
<td>
  <select
    value={item.category}
    onChange={(e) =>
      handleCategoryChange(item.id,  e.target.value)
    }
  >
    {Object.keys(taxRates).map((category) => (
      <option key={category} value={category}>
        {category}
      </option>
    ))}
  </select>

   {item.autoDetected && (
    <small style={{ color: "green", marginLeft: "8px" }}>
      Auto-detected
    </small>
  )}
</td>
      <td>
        <input
          type="number"
          value={item.quantity}
          onChange={(e) =>
            handleItemChange(item.id, "quantity", e.target.value)
          }
        />
      </td>

      <td>
        <input
          type="number"
          value={item.price}
          onChange={(e) =>
            handleItemChange(item.id, "price", e.target.value)
          }
        />
      </td>
<td>
  ₹{calculateItemTotal(item.quantity, item.price).toFixed(2)}
</td>

<td>
  <button
    className="remove-btn"
    onClick={() => removeItem(item.id)}
  >
    Remove
  </button>
</td>
    </tr>
  ))}
</tbody>
</table>
<button
  className="add-item-btn"
  onClick={addNewItem}
>
  Add New Item
</button>
<button
  className="pdf-btn"
  onClick={generatePDF}
>
  Export as PDF
</button>



<div className="totals-summary">
  <h2>Invoice Summary</h2>

  <div className="summary-row">
    <span>Subtotal:</span>
    <span>₹{subtotal.toFixed(2)}</span>
  </div>

  <div className="summary-row">
    <span>Total GST:</span>
    <span>₹{totalGST.toFixed(2)}</span>
  </div>

  <hr />

  <div className="summary-row grand-total">
    <strong>Grand Total:</strong>
    <strong>₹{grandTotal.toFixed(2)}</strong>
  </div>
</div>

<div className="invoice-summary">
  <h2>Invoice Summary</h2>

  <div className="summary-details">
    <p>
      <strong>Invoice Number:</strong> {invoiceNumber}
    </p>

    <p>
      <strong>Invoice Date:</strong> {invoiceDate}
    </p>

    <p>
      <strong>Client Name:</strong> {clientName}
    </p>

    <p>
      <strong>Client Address:</strong> {clientAddress}
    </p>
  </div>
</div>


<div className="invoice-footer">
  <hr />

  <p>
    <strong>Thank you for your business!</strong>
  </p>

  <p>Please visit again.</p>

  <div className="signature">
    <p>Authorized Signature</p>
  </div>
</div>





    </div>

  );
}

export default App
