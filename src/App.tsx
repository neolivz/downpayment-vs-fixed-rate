import React, { useState, useEffect } from "react";

const App: React.FC = () => {
  const [purchasePrice, setPurchasePrice] = useState<number>(1000000);
  const [initialPaymentAmount, setInitialPaymentAmount] =
    useState<number>(200000);
  const [loanInterestRate, setLoanInterestRate] = useState<number>(9);
  const [investmentInterestRate, setInvestmentInterestRate] =
    useState<number>(8);
  const [loanYears, setLoanYears] = useState<number>(5);
  const [currencyCode, setCurrencyCode] = useState<string>("INR");

  const [totalLoanInterestPaid, setTotalLoanInterestPaid] = useState<number>(0);
  const [totalInvestmentReturns, setTotalInvestmentReturns] =
    useState<number>(0);
  const [netProfit, setNetProfit] = useState<number>(0);

  const formatCurrency = (amount: number, currency: string): string => {
    const userLocale: string = navigator.language || "en-US";
    let effectiveCurrency: string = currency;

    if (!effectiveCurrency || effectiveCurrency.length !== 3) {
      effectiveCurrency = "INR";
    }

    return new Intl.NumberFormat(userLocale, {
      style: "currency",
      currency: effectiveCurrency,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateMonthlyPayment = (
    rate: number,
    numberOfPeriods: number,
    presentValue: number
  ): number => {
    if (rate === 0) return -presentValue / numberOfPeriods;
    const monthlyRate = rate;
    const totalPeriods = numberOfPeriods;
    const principalValue = presentValue;
    return (
      (principalValue * monthlyRate) /
      (1 - Math.pow(1 + monthlyRate, -totalPeriods))
    );
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const parseAndSet = <T,>(
      paramName: string,
      setterFunc: React.Dispatch<React.SetStateAction<T>>,
      typeCast: (value: string) => T,
      defaultValue: T
    ) => {
      const value = params.get(paramName);
      if (value !== null) {
        const castedValue = typeCast(value);
        if (typeof castedValue === "number" && isNaN(castedValue)) {
          setterFunc(defaultValue);
        } else {
          setterFunc(castedValue);
        }
      } else if (defaultValue !== undefined) {
        setterFunc(defaultValue);
      }
    };

    parseAndSet<number>("purchasePrice", setPurchasePrice, Number, 1000000);
    parseAndSet<number>(
      "initialPaymentAmt",
      setInitialPaymentAmount,
      Number,
      200000
    );
    parseAndSet<number>("loanRate", setLoanInterestRate, Number, 9);
    parseAndSet<number>("investmentRate", setInvestmentInterestRate, Number, 8);
    parseAndSet<number>("loanYears", setLoanYears, Number, 5);

    let defaultBrowserCurrency: string = "INR";
    try {
      defaultBrowserCurrency =
        new Intl.NumberFormat(navigator.language).resolvedOptions().currency ||
        "INR";
    } catch {
      console.warn(
        "Could not determine default browser currency, falling back to INR."
      );
    }
    parseAndSet<string>(
      "currencyCode",
      setCurrencyCode,
      String,
      defaultBrowserCurrency
    );
  }, []);

  useEffect(() => {
    const loanRateDecimal: number = loanInterestRate / 100;
    const investmentRateDecimal: number = investmentInterestRate / 100;

    const principalAmount: number = purchasePrice - initialPaymentAmount;

    let calculatedTotalLoanInterest: number = 0;
    if (principalAmount > 0 && loanRateDecimal > 0 && loanYears > 0) {
      const loanRateMonthly: number = loanRateDecimal / 12;
      const numberOfLoanPaymentsMonths: number = loanYears * 12;
      const monthlyPayment: number = calculateMonthlyPayment(
        loanRateMonthly,
        numberOfLoanPaymentsMonths,
        principalAmount
      );
      const totalAmountPaid: number =
        monthlyPayment * numberOfLoanPaymentsMonths;
      calculatedTotalLoanInterest = totalAmountPaid - principalAmount;
    }

    let calculatedTotalInvestmentReturns: number = 0;
    if (principalAmount > 0 && investmentRateDecimal > 0 && loanYears > 0) {
      const futureValueInvestment: number =
        principalAmount * Math.pow(1 + investmentRateDecimal, loanYears);
      calculatedTotalInvestmentReturns =
        futureValueInvestment - principalAmount;
    }

    const calculatedNetProfit: number =
      calculatedTotalInvestmentReturns - calculatedTotalLoanInterest;

    setTotalLoanInterestPaid(calculatedTotalLoanInterest);
    setTotalInvestmentReturns(calculatedTotalInvestmentReturns);
    setNetProfit(calculatedNetProfit);
  }, [
    purchasePrice,
    initialPaymentAmount,
    loanInterestRate,
    investmentInterestRate,
    loanYears,
    currencyCode,
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4 sm:p-6 font-inter">
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 w-full max-w-lg">
        <h1 className="text-3xl sm:text-4xl font-bold text-center text-gray-800 mb-6">
          Loan vs. Pay Calculator 💡💰
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="flex flex-col">
            <label
              htmlFor="purchasePrice"
              className="text-gray-700 text-sm font-medium mb-1"
            >
              Purchase Price
            </label>
            <input
              type="number"
              id="purchasePrice"
              value={purchasePrice}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setPurchasePrice(parseFloat(e.target.value) || 0)
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-200"
            />
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="initialPaymentAmount"
              className="text-gray-700 text-sm font-medium mb-1"
            >
              Initial Payment
            </label>
            <input
              type="number"
              id="initialPaymentAmount"
              value={initialPaymentAmount}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setInitialPaymentAmount(parseFloat(e.target.value) || 0)
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-200"
            />
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="loanInterestRate"
              className="text-gray-700 text-sm font-medium mb-1"
            >
              Loan Rate (%)
            </label>
            <input
              type="number"
              id="loanInterestRate"
              value={loanInterestRate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setLoanInterestRate(parseFloat(e.target.value) || 0)
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-200"
            />
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="investmentInterestRate"
              className="text-gray-700 text-sm font-medium mb-1"
            >
              Investment Rate (%)
            </label>
            <input
              type="number"
              id="investmentInterestRate"
              value={investmentInterestRate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setInvestmentInterestRate(parseFloat(e.target.value) || 0)
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-200"
            />
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="loanYears"
              className="text-gray-700 text-sm font-medium mb-1"
            >
              Tenure (Years)
            </label>
            <input
              type="number"
              id="loanYears"
              value={loanYears}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setLoanYears(parseInt(e.target.value) || 0)
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-200"
            />
          </div>

          <div className="flex flex-col">
            <label
              htmlFor="currencyCode"
              className="text-gray-700 text-sm font-medium mb-1"
            >
              Currency Code (e.g., INR, USD)
            </label>
            <input
              type="text"
              id="currencyCode"
              value={currencyCode}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCurrencyCode(e.target.value.toUpperCase().trim())
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-200"
              placeholder="e.g., INR, USD"
              maxLength={3}
            />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-400 to-blue-500 text-white rounded-lg p-5 shadow-lg">
          <h2 className="text-2xl font-semibold mb-3">
            Your Financial Outlook:
          </h2>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-lg">
              <span className="font-medium">Selected Initial Payment:</span>
              <span>
                {formatCurrency(initialPaymentAmount, currencyCode)} 💰
              </span>
            </div>
            <div className="flex justify-between items-center text-lg">
              <span className="font-medium">Total Loan Interest Paid:</span>
              <span>
                {formatCurrency(totalLoanInterestPaid, currencyCode)} 💸
              </span>
            </div>
            <div className="flex justify-between items-center text-lg">
              <span className="font-medium">Total Investment Returns:</span>
              <span>
                {formatCurrency(totalInvestmentReturns, currencyCode)} 📈
              </span>
            </div>
            <div className="flex justify-between items-center text-2xl pt-2 border-t border-white border-opacity-30 mt-3">
              <span className="font-bold">Net Profit/Loss:</span>
              <span
                className={`${
                  netProfit >= 0 ? "text-white" : "text-red-300"
                } font-bold`}
              >
                {formatCurrency(netProfit, currencyCode)} 🔥
              </span>
            </div>
          </div>
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          "Don't tie up your cash in a depreciating asset, make your money work
          for you!"
        </p>
      </div>
    </div>
  );
};

export default App;
