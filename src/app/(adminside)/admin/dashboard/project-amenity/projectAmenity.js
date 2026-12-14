"use client";
import { adminApiWithAuth } from "../../_lib/adminApiAuth";
import axios from "axios";
import { useMemo, useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import { toast } from "../../_lib/adminToast";
import Multiselect from "multiselect-react-dropdown";
import {
  AdminTableDeleteIcon,
  AdminTableEditIcon,
} from "../common-model/admin-table-icons";
import { LoadingSpinner } from "@/app/_global_components/LoadingSpinner";
import CommonModal from "../common-model/common-model";
import { useRouter } from "next/navigation";
import DashboardHeader from "../common-model/dashboardHeader";
import DataTable from "../common-model/data-table";
import ProjectSelect from "../common-model/project-select";



export default function ProjectsAmenity({
  projectList,
  amenityList,
  projectsWithAmenity = [],
}) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [validated, setValidated] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [buttonName, setButtonName] = useState("");
  const [confirmBox, setConfirmBox] = useState(false);
  const [showLoading, setShowLoading] = useState(false);
  const [selectedValue, setSelectedValue] = useState([]);
  const [showAmenityError, setShowAmenityError] = useState(false);
  const [projectListOptions, setProjectListOptions] = useState([]);
  const [isDisabled, setIsDisabled] = useState(false);
  const [loadingAmenities, setLoadingAmenities] = useState(false);

  const projectIdsWithAmenity = useMemo(
    () => new Set(projectsWithAmenity.map((item) => item.projectId)),
    [projectsWithAmenity],
  );

  // Handler for selecting an option
  const onSelect = (selectedList) => {
    setSelectedValue(selectedList); // Update selected values state
  };
  // Handler for removing an option
  const onRemove = (removedList) => {
    setSelectedValue(removedList); // Update selected values state
  };
  // The modal body scrolls, so bring the freshly opened list into view
  const revealAmenityList = (e) => {
    const wrapper = e.currentTarget;
    requestAnimationFrame(() => {
      wrapper
        .querySelector(".optionListContainer")
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  };
  const openAddModel = () => {
    setIsDisabled(false);
    setProjectId("");
    setSelectedValue([]);
    setProjectListOptions(
      [...projectList].sort((a, b) =>
        (a.projectName ?? "").localeCompare(b.projectName ?? ""),
      ),
    );
    setValidated(false);
    setShowAmenityError(false);
    setShowModal(true);
    setTitle("Add Project Amenity");
    setButtonName("Add");
  };

  //Handling submitting form
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = {
      amenityList: selectedValue,
      projectId: projectId,
    };
    if (
      !Number(projectId) ||
      form.checkValidity() === false ||
      selectedValue.length === 0
    ) {
      e.stopPropagation();
      if (selectedValue.length === 0) {
        setShowAmenityError(true);
      }
    } else {
      try {
        setShowLoading(true);
        setButtonName("");
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}projects/add-update-amenity`,
          data,
          adminApiWithAuth(),
        );
        if (response.data.isSuccess === 1) {
          router.refresh();
          toast.success(response.data.message);
          setShowModal(false);
        } else {
          toast.error(response.data.message);
        }
      } catch (error) {
        const statusCode = error?.response?.status;
        const message =
          error?.response?.data?.message ||
          (statusCode === 403
            ? "Permission denied: you need project management access."
            : "Failed to update project amenities.");
        toast.error(message);
      } finally {
        setShowLoading(false);
        setButtonName(projectIdsWithAmenity.has(Number(projectId)) ? "Update" : "Add");
      }
    }
    setValidated(true);
  };
  // Fetch project's amenities
  const fetchProjectAmenities = async (projectId) => {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}amenity/get-by-project-id/${projectId}`,
      adminApiWithAuth(),
    );
    return response.data;
  };
  const loadProjectAmenities = async (id) => {
    setLoadingAmenities(true);
    try {
      const amenities = await fetchProjectAmenities(id);
      setSelectedValue(Array.isArray(amenities) ? amenities : []);
    } catch (error) {
      setSelectedValue([]);
      toast.error(
        error?.response?.data?.message ||
          "Could not load this project's amenities.",
      );
    } finally {
      setLoadingAmenities(false);
    }
  };

  const openEditPopUp = async (item) => {
    setSelectedValue([]);
    setProjectListOptions(projectList);
    setIsDisabled(true);
    setValidated(false);
    setShowAmenityError(false);
    setShowModal(true);
    setTitle("Update Project Amenity");
    setButtonName("Update");
    setProjectId(item.id);
    await loadProjectAmenities(item.id);
  };

  // Picking a project that already has amenities loads them for editing
  const handleProjectPick = async (id) => {
    setProjectId(id);
    setShowAmenityError(false);
    if (projectIdsWithAmenity.has(Number(id))) {
      setTitle("Update Project Amenity");
      setButtonName("Update");
      await loadProjectAmenities(id);
    } else {
      setTitle("Add Project Amenity");
      setButtonName("Add");
      setSelectedValue([]);
    }
  };

  const openConfirmationBox = (id) => {
    setProjectId(id);
    setConfirmBox(true);
  };

  const projectsWithAmenities = projectsWithAmenity.map((item, index) => ({
    id: item.projectId,
    projectName: item.projectName,
    amenitiesName: item.amenities ?? "",
    index: index + 1,
  }));

  //Defining table columns
  const columns = [
    {
      field: "index",
      headerName: "S.no",
      width: 100,
      cellClassName: "centered-cell",
    },
    { field: "projectName", headerName: "Project Name", flex: 1 },
    {
      field: "amenitiesName",
      headerName: "Amenities",
      flex: 2,
      renderCell: (params) => (
        <span
          title={params.value}
          style={{ overflow: "hidden", textOverflow: "ellipsis" }}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      width: 120,
      renderCell: (params) => (
        <div className="d-flex align-items-center gap-2">
          <span
            className="d-inline-flex"
            style={{ cursor: "pointer" }}
            onClick={() => openConfirmationBox(params.row.id)}
            role="presentation"
          >
            <AdminTableDeleteIcon />
          </span>
          <span
            className="d-inline-flex"
            style={{ cursor: "pointer" }}
            onClick={() => openEditPopUp(params.row)}
            role="presentation"
          >
            <AdminTableEditIcon />
          </span>
        </div>
      ),
    },
  ];
  return (
    <>
      <DashboardHeader
        buttonName={"+ Add Project Amenity"}
        functionName={openAddModel}
        heading={"Manage Project & Amenity"}
      />
      <div className="table-container">
        <DataTable columns={columns} list={projectsWithAmenities} />
      </div>
      {/* Modal for adding a new city */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="admin-modal-surface" dialogClassName="admin-modal-dialog">
        <Modal.Header closeButton>
          <Modal.Title>{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form noValidate validated={validated} onSubmit={handleSubmit}>
            <Form.Group controlId="selectAmenityForProject">
              <Form.Label>
                <b>Select Project</b>
              </Form.Label>
              <ProjectSelect
                options={projectListOptions}
                value={projectId}
                onChange={handleProjectPick}
                disabled={isDisabled}
                invalid={validated && !Number(projectId)}
                hint={(item) =>
                  projectIdsWithAmenity.has(item.id) ? "Has amenities" : ""
                }
              />
              {validated && !Number(projectId) && (
                <div className="text-danger mt-1">Project is required !</div>
              )}
            </Form.Group>
            <Form.Group className="mt-3">
              <Form.Label>
                <b>Select Amenities</b>
              </Form.Label>
              <div onFocusCapture={revealAmenityList}>
                <Multiselect
                  options={amenityList}
                  selectedValues={selectedValue}
                  onSelect={onSelect}
                  onRemove={onRemove}
                  displayValue="title"
                  placeholder="Search amenities"
                  showCheckbox
                  avoidHighlightFirstOption
                  className={`admin-amenity-multiselect${showAmenityError ? " is-invalid" : ""}`}
                />
              </div>
              {loadingAmenities && (
                <div className="text-muted mt-1">Loading current amenities…</div>
              )}
              {showAmenityError && (
                <div className="text-danger mt-1">
                  At least one amenity is required!
                </div>
              )}
            </Form.Group>
            <Button
              className="mt-3 btn btn-success"
              type="submit"
              disabled={showLoading || loadingAmenities}
            >
              {buttonName} <LoadingSpinner show={showLoading} />
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
      <CommonModal
        api={`${process.env.NEXT_PUBLIC_API_URL}project-amenity/delete/${projectId}`}
        confirmBox={confirmBox}
        setConfirmBox={setConfirmBox}
      />
    </>
  );
}
