export function convertNumberToWords(amount: number): string {
  if (amount === 0) return "Zero Rupees Only";
  
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];
  
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
  ];

  function convertInteger(num: number): string {
    if (num === 0) return "";
    
    let str = "";
    
    // Crores (1,00,00,000)
    if (num >= 10000000) {
      str += convertInteger(Math.floor(num / 10000000)) + " Crore ";
      num %= 10000000;
    }
    
    // Lakhs (1,00,000)
    if (num >= 100000) {
      str += convertInteger(Math.floor(num / 100000)) + " Lakh ";
      num %= 100000;
    }
    
    // Thousands (1,000)
    if (num >= 1000) {
      str += convertInteger(Math.floor(num / 1000)) + " Thousand ";
      num %= 1000;
    }
    
    // Hundreds (100)
    if (num >= 100) {
      str += ones[Math.floor(num / 100)] + " Hundred ";
      num %= 100;
    }
    
    // Tens and Ones
    if (num > 0) {
      if (num < 20) {
        str += ones[num] + " ";
      } else {
        str += tens[Math.floor(num / 10)] + " ";
        if (num % 10 > 0) {
          str += ones[num % 10] + " ";
        }
      }
    }
    
    return str.trim();
  }

  // Handle decimals (Paise)
  const integerPart = Math.floor(amount);
  const decimalPart = Math.round((amount - integerPart) * 100);

  let words = "";

  if (integerPart > 0) {
    words += convertInteger(integerPart) + " Rupees";
  }

  if (decimalPart > 0) {
    if (integerPart > 0) {
      words += " and ";
    }
    words += convertInteger(decimalPart) + " Paise";
  }

  if (words === "") {
    return "Zero Rupees Only";
  }

  return words.trim() + " Only";
}
