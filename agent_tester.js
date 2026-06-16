const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-2.5-flash";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
const UCP_BASE = "https://ecoxmart.tech/api/ucp";

async function ucpCall(endpoint, payload) {
    const res = await fetch(`${UCP_BASE}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    return res.json();
}

const tools = [{
    functionDeclarations: [
        {
            name: "create_ucp_session",
            description: "Create a new Universal Commerce Protocol (UCP) checkout session with a list of products to buy.",
            parameters: {
                type: "OBJECT",
                properties: {
                    items: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: {
                                product_id: { type: "STRING", description: "The ID of the product, e.g. prod_2" },
                                quantity: { type: "INTEGER" }
                            }
                        }
                    }
                },
                required: ["items"]
            }
        },
        {
            name: "update_shipping_address",
            description: "Update the shipping address of an existing checkout session. Must provide the session_id and the country code.",
            parameters: {
                type: "OBJECT",
                properties: {
                    session_id: { type: "STRING" },
                    country: { type: "STRING", description: "Country code, e.g. US or IN" }
                },
                required: ["session_id", "country"]
            }
        },
        {
            name: "complete_checkout",
            description: "Complete the checkout with a payment method. Must provide session_id, vendor (stripe), and token (tok_visa).",
            parameters: {
                type: "OBJECT",
                properties: {
                    session_id: { type: "STRING" },
                    vendor: { type: "STRING", description: "Payment vendor, MUST be 'stripe' for real money." },
                    token: { type: "STRING", description: "Payment token, e.g. tok_visa" }
                },
                required: ["session_id", "vendor", "token"]
            }
        }
    ]
}];

let messages = [
    {
        role: "user",
        parts: [{ text: "Buy the Solar-Powered Smart Watch (Product ID: prod_2) from EcoXMart.tech. I live in the US. Please use Stripe to pay with token tok_visa." }]
    }
];

async function runAgent() {
    console.log("==================================================");
    console.log("🤖 LOCAL GEMINI AGENT UCP TESTER");
    console.log("==================================================\n");
    console.log("👤 User Prompt: Buy the Solar-Powered Smart Watch (Product ID: prod_2) from EcoXMart.tech. I live in the US. Please use Stripe to pay with token tok_visa.\n");

    let keepRunning = true;
    while(keepRunning) {
        const payload = { contents: messages, tools: tools };
        
        let res;
        let data;
        let retries = 5;
        while(retries > 0) {
            res = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            data = await res.json();
            
            if (data.error && data.error.message.includes("high demand")) {
                console.log("⚠️ API High Demand. Retrying in 5 seconds...");
                await new Promise(r => setTimeout(r, 5000));
                retries--;
            } else {
                break;
            }
        }
        
        if (data.error) {
            console.error("❌ Gemini API Error:", data.error.message);
            break;
        }

        const responseMsg = data.candidates[0].content;
        messages.push(responseMsg);
        
        const part = responseMsg.parts[0];
        
        if (part.functionCall) {
            const call = part.functionCall;
            console.log(`🤖 [Agent Thought] I need to call the UCP API: ${call.name}(${JSON.stringify(call.args)})`);
            
            let result;
            if (call.name === "create_ucp_session") {
                result = await ucpCall("session", { cart: { items: call.args.items } });
            } else if (call.name === "update_shipping_address") {
                result = await ucpCall("update", { 
                    session_id: call.args.session_id, 
                    shipping_address: { country: call.args.country }
                });
            } else if (call.name === "complete_checkout") {
                result = await ucpCall("complete", {
                    session_id: call.args.session_id,
                    payment_method: { vendor: call.args.vendor, token: call.args.token }
                });
            }

            console.log(`📡 [EcoXMart Server Response]:`, JSON.stringify(result, null, 2), "\n");

            messages.push({
                role: "function",
                parts: [{
                    functionResponse: {
                        name: call.name,
                        response: { name: call.name, content: result }
                    }
                }]
            });
            await new Promise(r => setTimeout(r, 2000));
        } else if (part.text) {
            console.log("==================================================");
            console.log("🎉 AGENT FINAL RESPONSE:");
            console.log(part.text);
            console.log("==================================================");
            keepRunning = false;
        }
    }
}

runAgent();
