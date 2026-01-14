({
    onRecordLoaded : function(cmp, event) {
      const changeType = event.getParams().changeType;
      if (changeType && changeType !== "LOADED") return;
  
      // 1) Read dashboard Id from Custom Label (admin-editable)
      const dashId = $A.get("$Label.c.CRM_Analytics_DashboardId");
      if (dashId) { cmp.set("v.dashboardId", dashId); }
  
      // 2) Get fields from current record
      const rec = cmp.get("v.simpleRecord") || {};
      const ownerId   = rec.OwnerId || null;
      const ownerName = (rec.Owner && rec.Owner.Name) ? rec.Owner.Name : null;
      const stageName = rec.StageName || null;
  
      // 3) Build filters for the dataset used by your dashboard widgets
      //    Use EITHER the dataset API name (developerName, no spaces) OR the dataset Id (0Fb...)
      const DATASET_KEY = "Opportunity_and_Account_Recipe"; // <-- change to your dataset API NAME
      // const DATASET_KEY = "0FbXXXXXXXXXXXXXXX";          // <-- or use your dataset Id instead
  
      // Build Aura-friendly filter JSON: { datasets: { "<key>": [ {fields, filter}, ... ] } }
      const dsFilters = [];
  
      // Prefer OwnerId (unique). If your dataset has OwnerName instead, switch the field below.
      if (ownerId) {
        dsFilters.push({
          fields: ["OwnerId"],                     // change to ["OwnerName"] if your dataset uses a name field
          filter: { operator: "in", values: [ownerId] }
        });
      } else if (ownerName) {
        dsFilters.push({
          fields: ["OwnerName"],                   // or ["Owner.Name"] if your dataset truly has a dotted field
          filter: { operator: "in", values: [ownerName] }
        });
      }
  
      if (stageName) {
        dsFilters.push({
          fields: ["StageName"],                   // ensure this matches your dataset
          filter: { operator: "in", values: [stageName] }
        });
      }
  
      if (dsFilters.length > 0) {
        const f = { datasets: {} };
        f.datasets[DATASET_KEY] = dsFilters;
        cmp.set("v.filtersJson", JSON.stringify(f));
      } else {
        cmp.set("v.filtersJson", "");              // no filters
      }
      
      // Debug logging
      console.log("Dashboard ID:", cmp.get("v.dashboardId"));
      console.log("Dataset Key:", DATASET_KEY);
      console.log("Filters:", cmp.get("v.filtersJson"));
      console.log("Record Data:", rec);
    },
  
    close : function() {
      $A.get("e.force:closeQuickAction").fire();
    }
  });
  