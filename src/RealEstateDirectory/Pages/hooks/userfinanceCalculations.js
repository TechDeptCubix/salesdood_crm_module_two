// utils/financeCalculations.js
export const calculateFinanceTotals = (contract, selectedUnits, selectedBuilding, dateMetrics, customVatPercents = {}) => {
  const rent = parseFloat(contract.rent) || 0;
  const serviceCharge = parseFloat(contract.serviceCharge) || 0;
  const deposit = parseFloat(contract.deposit) || 0;
  const ejariFee = parseFloat(contract.ejariFee) || 0;
  const commissionFee = parseFloat(contract.commissionFee) || 0;
  const parkingFee = parseFloat(contract.parkingFee) || 0;
  const discount = parseFloat(contract.discount) || 0;
  const otherFee = parseFloat(contract.otherFee) || 0;
  const preSettled = parseFloat(contract.preSettled) || 0;
  const currentUserfromLocal = localStorage.getItem("currentUser")
  const parsedUserFromLocal = JSON.parse(currentUserfromLocal)
  const vatPfromLocal = parsedUserFromLocal?.[0]?.vatp
  // const vatPfromLocal = currentUserfromLocal?.[0]?.vatp ? JSON.parse(currentUserfromLocal?.[0]?.vatp) : 0
  // console.log("vatPfromLocal:", vatPfromLocal)

  const isResidential = (contract.tenancyType || '').trim().toUpperCase() === 'RESIDENTIAL';
  const buildingVatPercent = parseFloat(selectedBuilding?.VATPercentage);
  // const defaultVatPercent = isResidential ? 0 : (isNaN(buildingVatPercent) ? 5 : buildingVatPercent);
  const defaultVatPercent = isResidential ? 0 : (isNaN(buildingVatPercent) ? vatPfromLocal : buildingVatPercent);
  // console.log("defaultVatPercent:", defaultVatPercent)
  const defaultServiceVatPercent = isResidential ? 0 : defaultVatPercent;

  const vatPercent = customVatPercents.rent !== '' && customVatPercents.rent !== undefined && customVatPercents.rent !== null
    ? parseFloat(customVatPercents.rent) : defaultVatPercent;
  const serviceVatPercent = customVatPercents.service !== '' && customVatPercents.service !== undefined && customVatPercents.service !== null
    ? parseFloat(customVatPercents.service) : defaultServiceVatPercent;
  const otherFeeVatPercent = customVatPercents.otherFee !== '' && customVatPercents.otherFee !== undefined && customVatPercents.otherFee !== null
    ? parseFloat(customVatPercents.otherFee) : defaultVatPercent;
  const parkingVatPercent = customVatPercents.parking !== '' && customVatPercents.parking !== undefined && customVatPercents.parking !== null
    ? parseFloat(customVatPercents.parking) : defaultVatPercent;
  const commissionVatPercent = customVatPercents.commission !== '' && customVatPercents.commission !== undefined && customVatPercents.commission !== null
    ? parseFloat(customVatPercents.commission) : defaultVatPercent;

  const totalRent = selectedUnits.reduce((sum, unit) => sum + (Number(unit.MonthlyRent) || 0), 0);
  const totalService = selectedUnits.reduce((sum, unit) => sum + (Number(unit.ServiceCharge) || 0), 0);

  const rentVat = rent > 0 ? (rent * vatPercent) / 100 : 0;
  // const rentVat = rent > 0 ?  ((rent - discount) * vatPercent) / 100 : 0;

  const serviceChargeAfterDiscount = serviceCharge > 0 ? (serviceCharge - discount) : 0;
  // const serviceVat = serviceCharge > 0 ? (serviceCharge * serviceVatPercent) / 100 : 0;
  const serviceVat = serviceCharge > 0 ? (serviceChargeAfterDiscount * serviceVatPercent) / 100 : 0;
  const commissionVat = commissionFee > 0 ? (commissionFee * commissionVatPercent) / 100 : 0;
  const parkingFeeVat = parkingFee > 0 ? (parkingFee * parkingVatPercent) / 100 : 0;
  const otherFeeVat = otherFee > 0 ? (otherFee * otherFeeVatPercent) / 100 : 0;
  const ejariVat = ejariFee > 0 ? (ejariFee * defaultVatPercent) / 100 : 0;

  // const grossTotal = rent + serviceCharge + ejariFee + commissionFee + (parkingFee) + otherFee ;
  const grossTotal = rent + (serviceCharge - discount) + ejariFee + commissionFee + (parkingFee - parkingFeeVat) + (otherFee - otherFeeVat);
  const totalIncome = rent + serviceCharge + ejariFee + commissionFee + parkingFee + otherFee;
  // const netIncome = totalIncome - preSettled;
  const netIncome = grossTotal - preSettled;

  const totalOthersVAT = otherFeeVat + parkingFeeVat + commissionVat + serviceVat;
  // const total = rent + rentVat + otherFee + otherFeeVat + parkingFee + parkingFeeVat + commissionFee + commissionVat + serviceCharge + serviceVat + ejariFee + deposit - discount - preSettled;
  // const total = rent + rentVat + otherFee + parkingFee + commissionFee + serviceCharge + serviceVat + ejariFee + deposit - discount - preSettled;
  // const total = rent - rentVat + otherFee - otherFeeVat + parkingFee - parkingFeeVat + commissionFee - commissionVat + (serviceCharge - discount) // + serviceVat + ejariFee + deposit  - preSettled;
  // const total = (rent + (otherFee - otherFeeVat) + (parkingFee - parkingFeeVat) + (commissionFee - commissionVat) + (serviceCharge - discount) + ejariFee);
  const otherFeeExlVat = otherFee - otherFeeVat;
  const parkingFeeExlVat = parkingFee - parkingFeeVat;
  const commissionFeeExlVat = commissionFee - commissionVat;
  const scAfterDiscount = serviceCharge - discount;
  // const total = scAfterDiscount + commissionFeeExlVat + parkingFeeExlVat + otherFeeExlVat + ejariFee + rent;
  // const total = rent + ejariFee + otherFeeExlVat + parkingFeeExlVat + commissionFeeExlVat + scAfterDiscount ;

  // console.log("VAT Calculation:", {
  //   ejariVat,
  //   otherFeeVat,
  //   parkingFeeVat,
  //   commissionVat,
  //   serviceVat,
  //   totalOthersVAT,
  // });

  // rent + deposit + commission + parkingExclVAT + ejari + otherExclVAT + scExclVAT
  // 4500+100+220+46+285+380
  // rent+deposit+scAfterdiscount+othervattotal+othereclvat+parkingfeeexclvat
  const total = scAfterDiscount + commissionFeeExlVat + parkingFeeExlVat + otherFeeExlVat + deposit + rent + totalOthersVAT;

  return {
    otherFeeExlVat,
    parkingFeeExlVat,
    commissionFeeExlVat,
    rent,
    serviceCharge,
    deposit,
    ejariFee,
    ejariVat,
    commissionFee,
    parkingFee,
    parkingFeeVat,
    discount,
    otherFee,
    otherFeeVat,
    preSettled,
    totalRent,
    totalService,
    vatPercent,
    serviceVatPercent,
    otherFeeVatPercent,
    parkingVatPercent,
    commissionVatPercent,
    vatAmt: rentVat,
    serviceVatAmt: serviceVat,
    commissionVatAmt: commissionVat,
    grossTotal,
    totalIncome,
    netIncome,
    netRent: rent + rentVat,
    netService: serviceCharge + serviceVat,
    netCommission: commissionFee + commissionVat,
    totalAllocation: rent + serviceCharge + ejariFee + commissionFee + parkingFee,
    totalUnits: selectedUnits.length,
    totalOthersVAT,
    total
  };
};


// {
//   //"commissionFee": 60,
//   //"commissionVatAmount": 3,
//   //"deposit": 300,
//   //"discount": 50,
//   //"ejariFee": 200,
//   //"grossTotal": 5490,
//   //"netCommission": 63,
//   //"netIncome": 5400,
//   //"netRent": 4725,
//   //"netService": 241.5,
//   //"otherFee": 100,
//   //"parkingFee": 400,
//   //"preSettled": 40,
//   //"rentAmount": 4500,
//   //"rentForPeriod": 4500,
//   //"serviceCharge": 230,
//   //"serviceVatAmount": 11.5,
//   //"serviceVatPercent": 5,
//   //"totalAllocation": 5390,
//   //"totalIncome": 5440,
//   //"totalRent": 4500,
//   //"totalServiceCharge": 230,
//   //"totalUnitsCC": 1,
//   //"vatAmount": 225,
//   //"vatPercent": 5
// }

