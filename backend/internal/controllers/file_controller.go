package controllers

import (
	"net/http"
	"strconv"

	"github.com/yourorg/yourapp/internal/services"

	"github.com/gin-gonic/gin"
)

func UploadFile(c *gin.Context) {
	prefix := c.Query("prefix")
	fileHeader, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "Missing or invalid file: " + err.Error(),
		})
		return
	}

	s3Service := services.NewS3Service()
	s3Path, err := s3Service.UploadFile(prefix, fileHeader)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to upload file: " + err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"path":    s3Path,
		"message": "File uploaded successfully",
	})
}

func ListFiles(c *gin.Context) {
	prefix := c.Query("prefix")
	pageStr := c.DefaultQuery("page", "1")
	pageSizeStr := c.DefaultQuery("pageSize", "10")
	search := c.Query("search")

	page, err := strconv.Atoi(pageStr)
	if err != nil || page < 1 {
		page = 1
	}
	pageSize, err := strconv.Atoi(pageSizeStr)
	if err != nil || pageSize < 1 {
		pageSize = 10
	}

	files, total, err := services.NewS3Service().ListFilesPaginated(prefix, page, pageSize, search)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"files":     files,
		"page":      page,
		"pageSize":  pageSize,
		"total":     total,
		"totalPage": (total + pageSize - 1) / pageSize,
	})
}

func DeleteFile(c *gin.Context) {
	var req struct {
		Path string `json:"path" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "Invalid request body: " + err.Error(),
		})
		return
	}

	s3Service := services.NewS3Service()
	err := s3Service.DeleteFile(req.Path)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to delete file: " + err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "File deleted successfully",
		"path":    req.Path,
	})
}

func RenameFile(c *gin.Context) {
	var req struct {
		OldPath string `json:"oldPath" binding:"required"`
		NewPath string `json:"newPath" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "Invalid request body: " + err.Error(),
		})
		return
	}

	s3Service := services.NewS3Service()
	err := s3Service.RenameFile(req.OldPath, req.NewPath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to rename file: " + err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "File renamed successfully",
		"oldPath": req.OldPath,
		"newPath": req.NewPath,
	})
}
