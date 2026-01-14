import { LightningElement, api, wire } from 'lwc';
import { CloseActionScreenEvent } from 'lightning/actions';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import { loadStyle } from 'lightning/platformResourceLoader';
import WideModalCSS from '@salesforce/resourceUrl/qaWideModal';
import CRM_DASH_ID from '@salesforce/label/c.CRM_Analytics_DashboardId';

const USE_FILTERS = true;
const DATASET_KEY = 'Opportunity_and_Account_Recipe'; // or a 0Fb... dataset Id
const FIELDS = ['Opportunity.OwnerId','Opportunity.StageName'];

export default class CrmAnalytics extends LightningElement {
    @api recordId;

    // UI props
    height = 720;            // will be enlarged in connectedCallback()
    hideOnError = false;
  
    // Dashboard/Dataset
    dashboardId = CRM_DASH_ID;
    datasetKey = DATASET_KEY;
    stateJson = '';
  
    // Enlarge width via global CSS and set taller viewport height
    connectedCallback() {
      // widen the quick action modal only while this component is mounted
      document.body.classList.add('qa-wide-modal');
      // load the global CSS once
      loadStyle(this, WideModalCSS).catch(() => {});
      // make the dashboard taller based on viewport (cap at 1200px)
      const h = Math.min(Math.floor(window.innerHeight * 0.85), 1200);
      if (h > this.height) this.height = h;
    }
    disconnectedCallback() {
      document.body.classList.remove('qa-wide-modal');
    }
  
    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    wiredRecord({ data }) {
      if (!USE_FILTERS || !data) { this.stateJson = ''; return; }
      const ownerId = getFieldValue(data, 'Opportunity.OwnerId');
      const stage   = getFieldValue(data, 'Opportunity.StageName');
  
      const filters = [];
      if (ownerId) filters.push({ field: 'OwnerId', operator: 'in', values: [ownerId] });
      if (stage)   filters.push({ field: 'StageName', operator: 'in', values: [stage] });
  
      this.stateJson = (filters.length && this.datasetKey)
        ? JSON.stringify({ datasets: [{ developerName: this.datasetKey, filters }] })
        : '';
    }
  
    handleClose() { this.dispatchEvent(new CloseActionScreenEvent()); }

}