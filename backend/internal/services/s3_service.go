package services

import (
	"context"
	"fmt"
	"mime/multipart"
	"os"
	"path"
	"strings"
	"time"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
)

type FileObject struct {
	Name         string     `json:"name"`
	Path         string     `json:"path"`
	Type         string     `json:"type"` // "file" or "folder"
	Size         int64      `json:"size"`
	LastModified *time.Time `json:"lastModified"`
}

type S3Service struct {
	client     *s3.Client
	bucketName string
}

func NewS3Service() *S3Service {
	region := os.Getenv("AWS_REGION")
	accessKey := os.Getenv("AWS_ACCESS_KEY_ID")
	secretKey := os.Getenv("AWS_SECRET_ACCESS_KEY")
	bucket := os.Getenv("AWS_BUCKET")

	cfg, err := config.LoadDefaultConfig(context.TODO(),
		config.WithRegion(region),
		config.WithCredentialsProvider(credentials.NewStaticCredentialsProvider(accessKey, secretKey, "")),
	)
	if err != nil {
		panic("unable to load AWS SDK config: " + err.Error())
	}

	client := s3.NewFromConfig(cfg)

	return &S3Service{
		client:     client,
		bucketName: bucket,
	}
}

func (s *S3Service) ListFilesPaginated(prefix string, page, pageSize int, search string) ([]FileObject, int, error) {
	input := &s3.ListObjectsV2Input{
		Bucket:    aws.String(s.bucketName),
		Prefix:    aws.String(prefix),
		Delimiter: aws.String("/"),
	}

	resp, err := s.client.ListObjectsV2(context.TODO(), input)
	if err != nil {
		return nil, 0, err
	}

	var files []FileObject

	// Folders (CommonPrefixes)
	for _, cp := range resp.CommonPrefixes {
		name := *cp.Prefix
		displayName := name
		if prefix != "" {
			displayName = name[len(prefix):]
		}
		files = append(files, FileObject{
			Name:         displayName,
			Path:         name,
			Type:         "folder",
			Size:         0,
			LastModified: nil,
		})
	}

	// Files (Contents)
	for _, obj := range resp.Contents {
		if *obj.Key == prefix {
			continue
		}
		name := *obj.Key
		displayName := name
		if prefix != "" {
			displayName = name[len(prefix):]
		}
		var size int64
		if obj.Size != nil {
			size = *obj.Size
		}
		files = append(files, FileObject{
			Name:         displayName,
			Path:         name,
			Type:         "file",
			Size:         size,
			LastModified: obj.LastModified,
		})
	}

	// Filter by search query if provided
	if search != "" {
		filtered := make([]FileObject, 0, len(files))
		searchLower := strings.ToLower(search)
		for _, f := range files {
			if strings.Contains(strings.ToLower(f.Name), searchLower) {
				filtered = append(filtered, f)
			}
		}
		files = filtered
	}

	total := len(files)

	// Pagination
	start := (page - 1) * pageSize
	if start > total {
		return []FileObject{}, total, nil
	}
	end := start + pageSize
	if end > total {
		end = total
	}

	return files[start:end], total, nil
}

// UploadFile uploads a file to S3 under the given prefix and returns the S3 key.
func (s *S3Service) UploadFile(prefix string, fileHeader *multipart.FileHeader) (string, error) {
	file, err := fileHeader.Open()
	if err != nil {
		return "", fmt.Errorf("failed to open uploaded file: %w", err)
	}
	defer file.Close()

	// Clean up prefix and build key
	cleanPrefix := strings.Trim(prefix, "/")
	var key string
	if cleanPrefix != "" {
		key = path.Join(cleanPrefix, fileHeader.Filename)
	} else {
		key = fileHeader.Filename
	}

	_, err = s.client.PutObject(context.TODO(), &s3.PutObjectInput{
		Bucket: aws.String(s.bucketName),
		Key:    aws.String(key),
		Body:   file,
	})
	if err != nil {
		return "", fmt.Errorf("failed to upload to S3: %w", err)
	}

	return key, nil
}

func (s *S3Service) DeleteFile(key string) error {
	_, err := s.client.DeleteObject(context.TODO(), &s3.DeleteObjectInput{
		Bucket: aws.String(s.bucketName),
		Key:    aws.String(key),
	})
	if err != nil {
		return fmt.Errorf("failed to delete file from S3: %w", err)
	}
	return nil
}

func (s *S3Service) RenameFile(oldPath, newPath string) error {
	// Copy the object
	_, err := s.client.CopyObject(context.TODO(), &s3.CopyObjectInput{
		Bucket:     aws.String(s.bucketName),
		CopySource: aws.String(s.bucketName + "/" + oldPath),
		Key:        aws.String(newPath),
	})
	if err != nil {
		return fmt.Errorf("failed to copy file in S3: %w", err)
	}

	// Delete the old object
	_, err = s.client.DeleteObject(context.TODO(), &s3.DeleteObjectInput{
		Bucket: aws.String(s.bucketName),
		Key:    aws.String(oldPath),
	})
	if err != nil {
		return fmt.Errorf("failed to delete old file from S3: %w", err)
	}

	return nil
}
