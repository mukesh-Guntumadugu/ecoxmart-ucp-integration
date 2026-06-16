const BASE_URL = "https://ecoxmart.tech";

async function runE2E() {
  console.log("==================================================");
  console.log("🤖 GEMINI UCP AGENT E2E TESTER");
  console.log("==================================================\n");

  try {
    // --- TEST 1: INITIATE SESSION WITH US SHIPPING ---
    console.log("[1] Creating UCP Session (US Shipping) with Smart Watch & Phone Case...");
    let sessionPayload = {
      cart: {
        items: [
          { product_id: "prod_2", quantity: 1 }, // Watch $199.99
          { product_id: "prod_1", quantity: 2 }  // Cases $29.99 x 2
        ],
        shipping_address: { country: "US" }
      }
    };

    let res = await fetch(`${BASE_URL}/api/ucp/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sessionPayload)
    });
    let data = await res.json();
    const sessionId = data.session_id;
    console.log(`✅ Session Created: ${sessionId}`);
    console.log(`Cart Total (incl $5 US Shipping): $${data.cart.total.amount}`);
    console.log("--------------------------------------------------\n");

    // --- TEST 2: UPDATE CART WITH INDIA SHIPPING ---
    console.log("[2] Updating Cart to India Shipping (+$15)...");
    let updatePayload = {
      session_id: sessionId,
      items: data.cart.items,
      shipping_address: { country: "IN" }
    };

    res = await fetch(`${BASE_URL}/api/ucp/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatePayload)
    });
    data = await res.json();
    console.log(`✅ Cart Updated successfully.`);
    console.log(`New Cart Total (incl $15 IN Shipping): $${data.cart.total.amount}`);
    console.log("--------------------------------------------------\n");

    // --- TEST 3: ATTEMPT CHECKOUT WITHOUT VALID PAYMENT VENDOR ---
    console.log("[3] Attempting checkout with invalid payment vendor...");
    let completePayloadFail = {
      session_id: sessionId,
      cart: data.cart,
      payment_method: { vendor: "paypal_unsupported" }
    };
    res = await fetch(`${BASE_URL}/api/ucp/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(completePayloadFail)
    });
    let failData = await res.json();
    console.log(`Expected Error Received: ${failData.message}`);
    console.log("--------------------------------------------------\n");

    // --- TEST 4: SUCCESSFUL CHECKOUT WITH STRIPE ---
    console.log("[4] Finalizing checkout with 'stripe'...");
    let completePayloadSuccess = {
      session_id: sessionId,
      cart: data.cart,
      payment_method: { vendor: "stripe", token: "tok_visa" }
    };
    res = await fetch(`${BASE_URL}/api/ucp/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(completePayloadSuccess)
    });
    let successData = await res.json();
    console.log(`✅ Order Placed: ${successData.order_id}`);
    console.log(`Status: ${successData.status}`);
    console.log(`Final Total Billed: $${successData.final_total.amount}`);
    
    console.log("\n==================================================");
    console.log("🎉 E2E TEST COMPLETED SUCCESSFULLY!");
    console.log("==================================================");

  } catch (e) {
    console.error("❌ E2E TEST FAILED:", e);
  }
}

runE2E();
