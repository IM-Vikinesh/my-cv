export interface Service {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  price: string;
}

export const services: Service[] = [
  {
    id: "full-stack",
    number: "01",
    title: "Full-Stack Web Applications",
    subtitle: "End-to-end product development",
    priceLabel: "Starting at",
    price: "Price to be confirmed",
  },
  {
    id: "ai-apps",
    number: "02",
    title: "AI-Powered Apps & Automation",
    subtitle: "Intelligent workflows and assistants",
    priceLabel: "Starting at",
    price: "Price to be confirmed",
  },
  {
    id: "backend-apis",
    number: "03",
    title: "Backend APIs & Databases",
    subtitle: "Reliable data and service layers",
    priceLabel: "Starting at",
    price: "Price to be confirmed",
  },
  {
    id: "business-websites",
    number: "04",
    title: "Business Websites & Landing Pages",
    subtitle: "Professional web presence",
    priceLabel: "Starting at",
    price: "Price to be confirmed",
  },
  {
    id: "interactive-3d",
    number: "05",
    title: "Interactive 3D Web Experiences",
    subtitle: "Immersive frontend interactions",
    priceLabel: "Starting at",
    price: "Price to be confirmed",
  },
];
