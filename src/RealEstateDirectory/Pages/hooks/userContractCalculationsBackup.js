// hooks/useContractCalculations.js
import { useState, useEffect, useMemo } from 'react';

export const useContractCalculationsBackup = (data, selectedUnits, selectedBuilding, dateMetrics) => {
    const [calculationResults, setCalculationResults] = useState({
        rentAmount: 0,
        serviceCharge: 0,
        deposit: 0,
        ejariFee: 0,
        commissionFee: 0,
        parkingFee: 0,
        discount: 0,
        otherFee: 0,
        preSettled: 0,
        totalRent: 0,
        totalServiceCharge: 0,
        vatPercent: 5,
        serviceVatPercent: 5,
        vatAmount: 0,
        serviceVatAmount: 0,
        commissionVatAmount: 0,
        grossTotal: 0,
        totalIncome: 0,
        netIncome: 0,
        netRent: 0,
        netService: 0,
        netCommission: 0,
        totalUnitsCC: 0,
        rentForPeriod: 0,
        totalAllocation: 0
    });

    const totalUnitsCC = useMemo(() => {
        return selectedUnits.filter(unit => unit.UnitID || unit.unit_id).length;
    }, [selectedUnits]);

    const totalRentFromUnits = useMemo(() => {
        return selectedUnits.reduce((sum, unit) => sum + (Number(unit.MonthlyRent) || 0), 0);
    }, [selectedUnits]);

    const totalServiceFromUnits = useMemo(() => {
        return selectedUnits.reduce((sum, unit) => sum + (Number(unit.ServiceCharge) || 0), 0);
    }, [selectedUnits]);

    const calculate = () => {
        const contract = data.contract || {};

        const rentAmount = parseFloat(contract.rent) || 0;
        const serviceCharge = parseFloat(contract.serviceCharge) || 0;
        const deposit = parseFloat(contract.deposit) || 0;
        const ejariFee = parseFloat(contract.ejariFee) || 0;
        const commissionFee = parseFloat(contract.commissionFee) || 0;
        const parkingFee = parseFloat(contract.parkingFee) || 0;
        const discount = parseFloat(contract.discount) || 0;
        const otherFee = parseFloat(contract.otherFee) || 0;
        const preSettled = parseFloat(contract.preSettled) || 0;

        const isResidential = (contract.tenancyType || '').trim().toUpperCase() === 'RESIDENTIAL';
        const buildingVatPercent = parseFloat(selectedBuilding?.VATPercentage);
        const vatPercent = isResidential ? 0 : (isNaN(buildingVatPercent) ? 5 : buildingVatPercent);
        const serviceVatPercent = isResidential ? 0 : vatPercent;

        const years = dateMetrics.years || 0;
        const months = dateMetrics.months || 0;
        const days = dateMetrics.days || 0;
        const totalMonths = months + (years * 12);


        console.log("years:",years)
        console.log("months:",months)
        console.log("Days:",days)

        let calculatedRent = 0;
        let calculatedService = 0;
        let parkingTotal = 0;

        selectedUnits.forEach(unit => {
            if (unit.UnitID || unit.unit_id) {
                const unitRent = Number(unit.MonthlyRent) || 0;
                const unitService = Number(unit.ServiceCharge) || 0;
                const unitParking = Number(unit.ParkingFee) || 0;

                const dailyRent = unitRent / 30;
                // 4500/30= 150
                const dailyService = unitService / 30;
                // 230/30= 7.66
                // calculatedRent = calculatedRent + (unitRent * totalMonths) + (dailyRent * days);
                calculatedRent += (unitRent * totalMonths) + (dailyRent * days);
                // = 0 + (4500*2) + (150*0) = 9000

                // calculatedService = calculatedService + (unitService * totalMonths) + (dailyService * days);
                calculatedService += (unitService * totalMonths) + (dailyService * days);
                //   = 0+(230*2) + (0) = 460 



                parkingTotal += unitParking;
            }
        });

        const finalRent = rentAmount > 0 ? rentAmount : calculatedRent;
        // 3000
        const finalService = serviceCharge > 0 ? serviceCharge : calculatedService;
        // 100
        const finalParking = parkingFee > 0 ? parkingFee : parkingTotal;
        // 60

        const rentVat = (finalRent * vatPercent) / 100;
        // (3000*5)/100  = 150
        const serviceVat = (finalService * serviceVatPercent) / 100;
        // (100*5)/100=5
        const commissionVat = (commissionFee * vatPercent) / 100;
        // 20*5/100=1
        const netRent = finalRent + rentVat;
        // 3000+150 =3150
        const netService = finalService + serviceVat;
        // 100+5 =105
        const netCommission = commissionFee + commissionVat;
            // 20+1=21 
        const grossTotal = finalRent + finalService + ejariFee + commissionFee + finalParking + otherFee;
          // 3000+100+50+20+60+40= 3270
                            
        const totalIncome = grossTotal - discount;
                                // 3270-10 = 3260
        const netIncome = totalIncome - preSettled;
                                // 3260-10 = 3250

        let rentForPeriod = 0;
        let serviceForPeriod = 0;
        selectedUnits.forEach(unit => {
            if (unit.UnitID || unit.unit_id) {
                const unitRent = Number(unit.MonthlyRent) || 0;
                const unitService = Number(unit.ServiceCharge) || 0;
                const dailyRent = unitRent / 30;
                const dailyService = unitService / 30;
                rentForPeriod += (unitRent * totalMonths) + (dailyRent * days);
                // rentForPeriod += (rentAmount * totalMonths) + (dailyRent * days);
                serviceForPeriod += (unitService * totalMonths) + (dailyService * days);
            }
        });

        const results = {
            rentAmount: finalRent,
            serviceCharge: finalService,
            deposit,
            ejariFee,
            commissionFee,
            parkingFee: finalParking,
            discount,
            otherFee,
            preSettled,
            totalRent: finalRent,
            totalServiceCharge: finalService,
            totalUnitsCC,
            rentForPeriod: Math.round(rentForPeriod * 100) / 100,
            vatPercent,
            serviceVatPercent,
            vatAmount: Math.round(rentVat * 100) / 100,
            serviceVatAmount: Math.round(serviceVat * 100) / 100,
            commissionVatAmount: Math.round(commissionVat * 100) / 100,
            netRent: Math.round(netRent * 100) / 100,
            netService: Math.round(netService * 100) / 100,
            netCommission: Math.round(netCommission * 100) / 100,
            grossTotal: Math.round(grossTotal * 100) / 100,
            totalIncome: Math.round(totalIncome * 100) / 100,
            netIncome: Math.round(netIncome * 100) / 100,
            totalAllocation: Math.round((finalRent + finalService + ejariFee + commissionFee + finalParking) * 100) / 100,
                                        // 3000+100+50+20+60 = 3230
                                        // 4496.92+229.843+200+600+500=6,026.763
        };

        setCalculationResults(results);
        return results;
    };

    useEffect(() => {
        if (selectedUnits.length > 0) {
            calculate();
        }
    }, [data.contract, selectedUnits, selectedBuilding, dateMetrics]);

    const calculateDebit = () => {
        const results = calculationResults;
        return {
            totalDebit: results.grossTotal || 0,
        };
    };

    return {
        calculationResults,
        totalUnitsCC,
        totalRentFromUnits,
        totalServiceFromUnits,
        calculate,
        calculateDebit,
        calculateUnits: () => totalUnitsCC,
        calculateUnitRent: () => ({
            unitRent: Math.round(totalRentFromUnits),
            unitCommission: Math.round(totalServiceFromUnits)
        })
    };
};
