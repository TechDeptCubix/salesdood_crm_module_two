 if (response && response.length > 0) {
        const main = response[0];
        console.log("Fetched Sample Issue detail:", main);

        setDocumentData((prev) => ({
          ...prev,
          documentNo: String(
            main[config.fieldMappings.documentNo] || main.inv_no || ""
          ),
          proposalNo: main.lpo_no || main.Expr3 || "",
          customer: main.custref || "",
          customerAcc: main.type_no || "",
          salesperson: main.sale_man || "",
          salespersonId: main.sale_man || "",
          salespersonAcc: main.salesacc || "",
          salespersonAccDesc: main.salesAccDesc || "",
          date: main.inv_date ? main.inv_date.slice(0, 10) : todayDate,
          vatStatus: main.deliv_site || prev.vatStatus,
          cordinatorid: main.do_data || "",
          cordinatorName: main.cordinatorName || prev.cordinatorName || "",
        }));

        setDrAccount(main.cust_acc || "");
        setDrDesc(main.DrAccDesc || "");
        setCrAccount(main.salesacc || "");
        setCrDesc(main.salesAccDesc || "");
        setDiscountAmount(main.disc_amt || 0);
        setRoundOff(main.e || 0);

        const mappedItems = response.map((row, idx) => ({
          id: idx + 1,
          sino: idx + 1,
          code: row.code || row.do_icode || "",
          description: row.idesc || "",
          location: row.locn || currentLocation || "MAIN SHOP",
          unit: row.unit || row.punit || "",
          qty: row.tr_qty2 || row.tr_qty || row.so_qty || 0,
          unitPrice: row.funit_pric || row.unit_price || row.unit_cost || 0,
          discount: row.discount || 0,
          fraction: row.fraction != null ? String(row.fraction) : "1",
          "vat%": row.bcdisc || 0,
          cntrl: row.soGuid || row.it_slno || "",
          amount: row.line_total || row.fline_tota || 0,
        }));

        setItems(mappedItems);
      }