import * as React from "react";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import EditIcon from "@mui/icons-material/Edit";
import AddCardIcon from "@mui/icons-material/AddCard";
import DownloadIcon from "@mui/icons-material/Download";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import NotesIcon from "@mui/icons-material/Notes";
import SearchIcon from "@mui/icons-material/Search";
import HistoryIcon from "@mui/icons-material/History";
import ListAltIcon from "@mui/icons-material/ListAlt";
import HandymanIcon from "@mui/icons-material/Handyman";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import PaymentIcon from "@mui/icons-material/Payment";
import DeleteIcon from "@mui/icons-material/Delete";
import { useNavigate } from "react-router-dom";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import BuildIcon from "@mui/icons-material/Build";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function LongMenu({   
  onMoveToOpen,
  onMoveToWorkInProgress,
  onMoveToVehicleReady,
  onMoveToPaymentDue,
  actionLabel }) {
  const ITEM_HEIGHT = 48;

    const statusActions = {
    onMoveToOpen: {
      text: 'Revert Back to Open Job',
      icon: <LocalShippingIcon fontSize="small" className="mr-1" />,
      handler: onMoveToOpen
    },
    onMoveToWorkInProgress: {
      text: 'Mark as Work in Progress',
      icon: <BuildIcon fontSize="small" className="mr-1" />,
      handler: onMoveToWorkInProgress
    },
    onMoveToVehicleReady: {
      text: 'Mark Vehicle as Ready',
      icon: <CheckCircleIcon fontSize="small" className="mr-1" />,
      handler: onMoveToVehicleReady
    },
    onMoveToPaymentDue: {
      text: 'Mark as Payment Due',
      icon: <PaymentIcon fontSize="small" className="mr-1" />,
      handler: onMoveToPaymentDue
    }
  };

  const options = [
    // { text: 'Edit Order', icon: <EditIcon fontSize="small" /> , route:'edit-jobcard-detail' },
    statusActions[actionLabel],
    // {
    //   text: "Technician Worklog",
    //   icon: <HandymanIcon fontSize="small" />,
    //   route: "worklog",
    // },
    // {
    //   text: "Change to Previous Job Status",
    //   icon: <LocalShippingIcon fontSize="small" className="mr-1" />,
    //   action: { actionLabel },
    // },
    // {
    //   text: "Create/Edit Healthcard",
    //   icon: <AddCardIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
    // {
    //   text: "Download Technician Copy",
    //   icon: <DownloadIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
    // {
    //   text: "Create Purchase Order",
    //   icon: <ShoppingCartIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
    // {
    //   text: "Add/View Internal Notes",
    //   icon: <NotesIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
    // {
    //   text: "Edit Inspection",
    //   icon: <SearchIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
    // {
    //   text: "Activity Log",
    //   icon: <HistoryIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
    // {
    //   text: "Order Edit History",
    //   icon: <ListAltIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
    // {
    //   text: "Add Expense",
    //   icon: <AttachMoneyIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
    // {
    //   text: "Add advance payment",
    //   icon: <PaymentIcon fontSize="small" />,
    //   route: "advance-payment",
    // },
    // Add advance reciept
    // {
    //   text: "Add advance reciept",
    //   icon: <PaymentIcon fontSize="small" />,
    //   route: "reciept",
    // },
    // {
    //   text: "Cancel Order",
    //   icon: <DeleteIcon fontSize="small" />,
    //   route: "/open-jobcard-detail",
    // },
  ].filter(Boolean); ;

  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMenuItemClick = (option) => {
    handleClose();
    if (option.handler) {
      option.handler();
    } else if (option.route) {
      navigate(option.route);
    }
  };

  const navigate = useNavigate();
  const onMenuClick = (route) => {
    navigate(route);
  };

  return (
    <div>
      <IconButton
        aria-label="more"
        id="long-button"
        aria-controls={open ? "long-menu" : undefined}
        aria-expanded={open ? "true" : undefined}
        aria-haspopup="true"
        onClick={handleClick}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        id="long-menu"
        MenuListProps={{
          "aria-labelledby": "long-button",
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            style: {
              maxHeight: ITEM_HEIGHT * 4.5,
              width: "25ch",
            },
          },
        }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.text}
            onClick={() => handleMenuItemClick(option)}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            {option.icon}
            {option.text}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}
