import jcb from "../assets/images/jcb-card.svg";
import mastercard from "../assets/images/master-card.svg";
import napas from "../assets/images/napas.svg";
import visa from "../assets/images/visa-card.svg";

export const methods = [
  { name: "ATM", label: "Napas", logo: napas.src },
  { name: "MASTERCARD", label: "Mastercard", logo: mastercard.src },
  { name: "VISACARD", label: "Visa", logo: visa.src },
  { name: "JCBCARD", label: "JCB", logo: jcb.src },
];
