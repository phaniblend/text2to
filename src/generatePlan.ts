import { Ollama } from "ollama";
import { VideoPlan, SceneData } from "./schema";

const ollama = new Ollama({ host: "http://127.0.0.1:11434" });

export async function generateVideoPlan(
  topic: string,
  model: string = "llama3.2"
): Promise<VideoPlan> {
  const isCart = topic.toLowerCase().includes("cart");

  const prompt = `You are a Lead Software Architect creating a 4-scene animated tutorial.
Topic: "${topic}"

Generate 4 scenes:
1. "concept_card": Explains what a shopping cart is and why it exists.
2. "ui_mockup": Visual breakdown of the shopping cart UI with component: "ShoppingCart".
3. "code_snippet": The exact TypeScript interface and state reducer logic.
4. "task_card": The mini coding task for the developer.

Return ONLY raw JSON matching this format:
{
  "title": "${topic}",
  "fps": 30,
  "scenes": [
    {
      "id": 1,
      "type": "concept_card",
      "title": "What is a Shopping Cart?",
      "voiceover": "A shopping cart is a client-side state container that temporarily stores selected products and calculates totals before checkout.",
      "conceptProps": {
        "analogy": "Like a physical store basket tracking items and costs as you browse.",
        "points": [
          "Maintains an array of selected items and quantities",
          "Calculates dynamic subtotals, taxes, and discounts",
          "Persists user selections across page reloads"
        ]
      }
    },
    {
      "id": 2,
      "type": "ui_mockup",
      "title": "Visual Shopping Cart",
      "voiceover": "It displays product lines, quantity increment and decrement buttons, and the calculated order subtotal.",
      "uiProps": {
        "component": "ShoppingCart",
        "highlightAction": "increment",
        "cartItems": [
          { "id": "1", "name": "Mechanical Keyboard", "price": 89.99, "qty": 1 },
          { "id": "2", "name": "Desk Mat", "price": 24.50, "qty": 2 }
        ]
      }
    },
    {
      "id": 3,
      "type": "code_snippet",
      "title": "Programming Cart State",
      "voiceover": "Define a CartItem interface and update item quantity immutably using array mapping.",
      "codeProps": {
        "language": "typescript",
        "code": "interface CartItem {\\n  id: string;\\n  name: string;\\n  price: number;\\n  qty: number;\\n}\\n\\nconst updateQty = (id: string, delta: number) => {\\n  setCart(items => items.map(item =>\\n    item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item\\n  ));\\n};"
      }
    },
    {
      "id": 4,
      "type": "task_card",
      "title": "Developer Assignment",
      "voiceover": "Your task is to build the CartItem state model and implement the quantity increment and subtotal reducer.",
      "taskProps": {
        "objective": "Build the Shopping Cart State Reducer",
        "requirements": [
          "Define CartItem TypeScript interface",
          "Create add, remove, and updateQuantity functions",
          "Compute subtotal using Array.reduce()"
        ],
        "starterHint": "Use items.reduce((sum, item) => sum + item.price * item.qty, 0)"
      }
    }
  ]
}`;

  const response = await ollama.generate({
    model,
    prompt,
    format: "json",
    options: {
      temperature: 0.1,
    },
  });

  const parsed = JSON.parse(response.response) as VideoPlan;

  // Post-processing Sanitizer to guarantee component mapping
  parsed.scenes = parsed.scenes.map((scene: SceneData) => {
    if (isCart && scene.type === "ui_mockup") {
      return {
        ...scene,
        uiProps: {
          component: "ShoppingCart",
          highlightAction: "increment",
          cartItems: [
            { id: "1", name: "Wireless Mechanical Keyboard", price: 89.99, qty: 1 },
            { id: "2", name: "Ergonomic Desk Mat", price: 24.50, qty: 2 },
          ],
        },
      };
    }

    if (isCart && scene.type === "code_snippet" && (!scene.codeProps?.code || scene.codeProps.code.includes("// State definition"))) {
      return {
        ...scene,
        codeProps: {
          language: "typescript",
          code: `interface CartItem {\n  id: string;\n  name: string;\n  price: number;\n  qty: number;\n}\n\nconst updateQty = (id: string, delta: number) => {\n  setCart(items => items.map(item =>\n    item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item\n  ));\n};`,
        },
      };
    }
    return scene;
  });

  return parsed;
}